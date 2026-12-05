require('dotenv').config();
const mongoose = require('mongoose');
const { isDeepStrictEqual } = require('util');

const COLLECTIONS = [
    'users',
    'trackeddatas',
    'trackdataseries',
    'tracks',
    'remotedashboardcharts',
    'goals',
    'tags',
    'events',
];

const DOUBLE_FIELDS = {
    users: [
        'height',
        'weight',
        'currentBodyFatPct',
        'activityLevel',
        'dailyCalorieIntake',
        'wrist',
        'ankle',
    ],
    trackeddatas: ['value'],
    tracks: ['initialLBM'],
    goals: ['targetValue', 'targetValue2', 'currentValue'],
};

const ACCEPTED_DOUBLE_FIELD_TYPES = new Set(['double', 'int', 'long', 'decimal', 'null', 'missing']);
const NUMERIC_TYPES_TO_CONVERT = ['int', 'long', 'decimal'];
const OBSOLETE_USER_TARGET_FIELDS = ['targetWeight', 'targetBodyFatPct'];
const GOAL_NAMES_BY_TYPE = {
    WEIGHT_LOSS: 'Fat loss',
    MUSCLE_GAIN: 'Muscle gain',
};

const ETA_FIELDS = {
    message: 'message',
    isRealistic: 'isRealistic',
    additionalInfo: 'etaAdditionalInfo',
    explanation: 'etaExplanation',
};

function mapEtaToFields(eta) {
    if (eta === null) {
        return {
            message: null,
            isRealistic: null,
            etaAdditionalInfo: null,
            etaExplanation: null,
        };
    }

    if (!eta || typeof eta !== 'object' || Array.isArray(eta)) {
        throw new Error('Found a non-object goal eta; refusing to migrate it');
    }

    const unexpectedKeys = Object.keys(eta).filter((key) => !Object.hasOwn(ETA_FIELDS, key));
    if (unexpectedKeys.length > 0) {
        throw new Error('Found unrecognized goal eta fields; refusing to discard them');
    }

    const mapped = {};
    for (const [source, destination] of Object.entries(ETA_FIELDS)) {
        const value = eta[source] ?? null;
        if (
            (destination === 'isRealistic' && value !== null && typeof value !== 'boolean') ||
            (destination !== 'isRealistic' && value !== null && typeof value !== 'string')
        ) {
            throw new Error('Found an unexpected goal eta field type; refusing to migrate it');
        }
        mapped[destination] = value;
    }
    return mapped;
}

function validateAliases(user) {
    for (const [alias, canonical] of [['ankleCm', 'ankle'], ['wristCm', 'wrist']]) {
        if (Object.hasOwn(user, alias) && (
            !Object.hasOwn(user, canonical) || !Object.is(user[alias], user[canonical])
        )) {
            throw new Error('Found a measurement alias that is not an exact duplicate; refusing to remove it');
        }
    }
}

function validateGoalParams(goal) {
    const params = goal.params;
    if (
        params === null ||
        (typeof params === 'object' && !Array.isArray(params) && Object.keys(params).length === 0)
    ) {
        return;
    }

    throw new Error('Found non-empty goal params; refusing to remove them');
}

function validateGoalName(goal) {
    const type = goal.type ?? 'WEIGHT_LOSS';
    const expectedName = GOAL_NAMES_BY_TYPE[type];
    if (expectedName && goal.name != null && goal.name !== expectedName) {
        throw new Error('Found a custom name for a supported goal type; refusing to remove it');
    }
}

async function getFieldTypeCounts(collection, field) {
    return collection.aggregate([
        { $group: { _id: { $type: `$${field}` }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
    ]).toArray();
}

async function prepareMigration(db) {
    const existingCollections = new Set(
        (await db.listCollections({}, { nameOnly: true }).toArray())
            .map((collection) => collection.name),
    );
    const goals = await db.collection('goals').find({ eta: { $exists: true } }).toArray();
    const etaUpdates = goals.map((goal) => {
        const fields = mapEtaToFields(goal.eta);
        for (const [field, value] of Object.entries(fields)) {
            if (Object.hasOwn(goal, field) && !isDeepStrictEqual(goal[field], value)) {
                throw new Error('Found conflicting split goal fields; refusing to overwrite them');
            }
        }
        return { id: goal._id, fields };
    });

    const goalsWithParams = existingCollections.has('goals')
        ? await db.collection('goals').find({ params: { $exists: true } }).toArray()
        : [];
    goalsWithParams.forEach(validateGoalParams);
    const goalsWithNames = existingCollections.has('goals')
        ? await db.collection('goals').find({ name: { $exists: true } }).toArray()
        : [];
    goalsWithNames.forEach(validateGoalName);

    const users = await db.collection('users')
        .find({ $or: [{ ankleCm: { $exists: true } }, { wristCm: { $exists: true } }] })
        .toArray();
    users.forEach(validateAliases);

    const eventCompletionFields = existingCollections.has('events')
        ? await db.collection('events').countDocuments({ isDone: { $exists: true } })
        : 0;
    const usersWithObsoleteTargets = existingCollections.has('users')
        ? await db.collection('users').countDocuments({
            $or: OBSOLETE_USER_TARGET_FIELDS.map((field) => ({ [field]: { $exists: true } })),
        })
        : 0;

    const doubleFieldCounts = {};
    for (const [collectionName, fields] of Object.entries(DOUBLE_FIELDS)) {
        const collection = db.collection(collectionName);
        for (const field of fields) {
            const typeCounts = await getFieldTypeCounts(collection, field);
            const unexpectedTypes = typeCounts.filter(({ _id }) =>
                !ACCEPTED_DOUBLE_FIELD_TYPES.has(_id),
            );
            if (unexpectedTypes.length > 0) {
                throw new Error('Found a non-numeric value in a measurement field; refusing to migrate it');
            }
            doubleFieldCounts[`${collectionName}.${field}`] = typeCounts
                .filter(({ _id }) => NUMERIC_TYPES_TO_CONVERT.includes(_id))
                .reduce((sum, { count }) => sum + count, 0);
        }
    }

    const versionedCounts = {};
    for (const collectionName of COLLECTIONS) {
        versionedCounts[collectionName] = existingCollections.has(collectionName)
            ? await db.collection(collectionName).countDocuments({ __v: { $exists: true } })
            : 0;
    }

    return {
        etaUpdates,
        goalsWithParams,
        goalsWithNames,
        users,
        versionedCounts,
        doubleFieldCounts,
        eventCompletionFields,
        usersWithObsoleteTargets,
        existingCollections,
    };
}

async function applyMigration(db, plan) {
    const goals = db.collection('goals');
    for (const { id, fields } of plan.etaUpdates) {
        await goals.updateOne(
            { _id: id, eta: { $exists: true } },
            { $set: fields, $unset: { eta: '' } },
        );
    }

    for (const goal of plan.goalsWithParams) {
        await goals.updateOne(
            { _id: goal._id, params: goal.params },
            { $unset: { params: '' } },
        );
    }

    for (const goal of plan.goalsWithNames) {
        await goals.updateOne(
            { _id: goal._id, name: goal.name },
            { $unset: { name: '' } },
        );
    }

    for (const [collectionName, fields] of Object.entries(DOUBLE_FIELDS)) {
        const collection = db.collection(collectionName);
        for (const field of fields) {
            await collection.updateMany(
                {
                    [field]: { $exists: true },
                    $expr: { $in: [{ $type: `$${field}` }, NUMERIC_TYPES_TO_CONVERT] },
                },
                [{ $set: { [field]: { $toDouble: `$${field}` } } }],
            );
        }
    }

    const users = db.collection('users');
    for (const user of plan.users) {
        const unset = {};
        const filter = { _id: user._id };
        for (const alias of ['ankleCm', 'wristCm']) {
            if (Object.hasOwn(user, alias)) {
                const canonical = alias === 'ankleCm' ? 'ankle' : 'wrist';
                unset[alias] = '';
                filter[alias] = user[alias];
                filter[canonical] = user[canonical];
            }
        }
        await users.updateOne(filter, { $unset: unset });
    }

    if (plan.existingCollections.has('events')) {
        await db.collection('events').updateMany(
            { isDone: { $exists: true } },
            { $unset: { isDone: '' } },
        );
    }

    if (plan.existingCollections.has('users')) {
        await db.collection('users').updateMany(
            {
                $or: OBSOLETE_USER_TARGET_FIELDS.map((field) => ({ [field]: { $exists: true } })),
            },
            { $unset: Object.fromEntries(OBSOLETE_USER_TARGET_FIELDS.map((field) => [field, ''])) },
        );
    }

    for (const collectionName of COLLECTIONS) {
        if (!plan.existingCollections.has(collectionName)) continue;
        await db.collection(collectionName).updateMany(
            { __v: { $exists: true } },
            { $unset: { __v: '' } },
        );
    }
}

async function verifyMigration(db, existingCollections) {
    const remainingEta = await db.collection('goals').countDocuments({ eta: { $exists: true } });
    const remainingGoalParams = existingCollections.has('goals')
        ? await db.collection('goals').countDocuments({ params: { $exists: true } })
        : 0;
    const remainingGoalNames = existingCollections.has('goals')
        ? await db.collection('goals').countDocuments({ name: { $exists: true } })
        : 0;
    const remainingAliases = await db.collection('users').countDocuments({
        $or: [{ ankleCm: { $exists: true } }, { wristCm: { $exists: true } }],
    });
    const remainingEventCompletionFields = existingCollections.has('events')
        ? await db.collection('events').countDocuments({ isDone: { $exists: true } })
        : 0;
    const remainingUserTargets = existingCollections.has('users')
        ? await db.collection('users').countDocuments({
            $or: OBSOLETE_USER_TARGET_FIELDS.map((field) => ({ [field]: { $exists: true } })),
        })
        : 0;
    const remainingVersionKeys = {};
    for (const collectionName of COLLECTIONS) {
        remainingVersionKeys[collectionName] = existingCollections.has(collectionName)
            ? await db.collection(collectionName).countDocuments({ __v: { $exists: true } })
            : 0;
    }

    const versionedCount = Object.values(remainingVersionKeys).reduce((sum, count) => sum + count, 0);
    const remainingIntegerFields = {};
    for (const [collectionName, fields] of Object.entries(DOUBLE_FIELDS)) {
        for (const field of fields) {
            const typeCounts = await getFieldTypeCounts(db.collection(collectionName), field);
            remainingIntegerFields[`${collectionName}.${field}`] = typeCounts
                .filter(({ _id }) => NUMERIC_TYPES_TO_CONVERT.includes(_id))
                .reduce((sum, { count }) => sum + count, 0);
        }
    }
    const remainingIntegerCount = Object.values(remainingIntegerFields)
        .reduce((sum, count) => sum + count, 0);
    if (
        remainingEta ||
        remainingGoalParams ||
        remainingGoalNames ||
        remainingAliases ||
        remainingEventCompletionFields ||
        remainingUserTargets ||
        versionedCount ||
        remainingIntegerCount
    ) {
        throw new Error('Migration verification found fields that were not fully migrated');
    }
    return {
        remainingEta,
        remainingGoalParams,
        remainingGoalNames,
        remainingAliases,
        remainingEventCompletionFields,
        remainingUserTargets,
        versionedCount,
        remainingIntegerCount,
    };
}

async function main() {
    if (!process.env.MONGO_URI) {
        throw new Error('MONGO_URI must be set before running this migration');
    }
    const apply = process.argv.includes('--apply');
    const unexpectedArgs = process.argv.slice(2).filter((arg) => arg !== '--apply');
    if (unexpectedArgs.length > 0) {
        throw new Error(`Unknown migration argument: ${unexpectedArgs[0]}`);
    }

    await mongoose.connect(process.env.MONGO_URI);
    const db = mongoose.connection.db;
    const plan = await prepareMigration(db);
    const versionedDocumentCount = Object.values(plan.versionedCounts)
        .reduce((sum, count) => sum + count, 0);

    console.log(JSON.stringify({
        goalsWithEtaToSplit: plan.etaUpdates.length,
        goalParamsToRemove: plan.goalsWithParams.length,
        goalNamesToRemove: plan.goalsWithNames.length,
        usersWithVerifiedDuplicateAliases: plan.users.length,
        numericValuesToConvert: Object.values(plan.doubleFieldCounts)
            .reduce((sum, count) => sum + count, 0),
        eventCompletionFieldsToRemove: plan.eventCompletionFields,
        usersWithObsoleteTargetsToClean: plan.usersWithObsoleteTargets,
        documentsWithVersionKey: versionedDocumentCount,
        mode: apply ? 'apply' : 'dry-run',
    }));

    if (apply) {
        await applyMigration(db, plan);
        const verification = await verifyMigration(db, plan.existingCollections);
        console.log(JSON.stringify({ verification }));
        console.log('Migration applied.');
    } else {
        console.log('No data changed. Re-run with --apply to apply this migration.');
    }
}

if (require.main === module) {
    main()
        .catch((error) => {
            console.error(`Schema migration failed: ${error.message}`);
            process.exitCode = 1;
        })
        .finally(async () => {
            if (mongoose.connection.readyState !== 0) await mongoose.disconnect();
        });
}

module.exports = {
    mapEtaToFields,
    validateAliases,
    validateGoalParams,
    validateGoalName,
};
