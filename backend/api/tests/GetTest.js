function GetTest({ models }) {
    return async function getTest({ }) {
        console.log('Test endpoint has been called!');

        let sample = await models.Sample.findOne();

        if (!sample) {
            const createdSample = await models.Sample.create({ title: 'This is a sample title' });
            return { title: createdSample?.title };
        }

        return { title: sample.title };
    }
}

module.exports = GetTest;