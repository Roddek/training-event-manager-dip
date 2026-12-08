import { Colors } from '@/shared/constants/theme';

export const GOAL_TYPES = [
    {
        name: 'Fat loss',
        type: 'WEIGHT_LOSS',
        color: Colors.unitBadgeBg,
        icon: 'trending-down',
        targetLabel: 'Target weight [kg]',
        hasTargetDate: true,
    },
    {
        name: 'Muscle gain',
        type: 'MUSCLE_GAIN',
        color: Colors.unitBadgeBg,
        icon: 'trending-up',
        targetLabel: 'Weight [kg]',
        secondaryTargetLabel: 'Body fat [%]',
        hasTargetDate: true,
    },
];
