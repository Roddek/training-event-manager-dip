/**
 * Health Indicators
 * Calculates BMI and categorizes it based on World Health Organization (WHO) standards.
 */

const BMICategory = {
    UNDERWEIGHT: 'Underweight',
    NORMAL: 'Normal weight',
    OVERWEIGHT: 'Overweight',
    OBESITY_I: 'Obesity Class I',
    OBESITY_II: 'Obesity Class II',
    OBESITY_III: 'Obesity Class III (Severe)'
};

/**
 * Calculates BMI and returns the exact score along with the WHO category.
 * @param {number} weightKg - Current body weight in kg.
 * @param {number} heightCm - Height in centimeters.
 * @returns {Object} { score: number, category: string }
 */
function calculateBMI(weightKg, heightCm) {
    const heightM = heightCm / 100;
    const bmiScore = weightKg / (heightM * heightM);
    
    // Round to 1 decimal place for standard display
    const roundedBMI = Math.round(bmiScore * 10) / 10;
    
    let category = '';
    
    // WHO Standard Classification
    if (roundedBMI < 18.5) {
        category = BMICategory.UNDERWEIGHT;
    } else if (roundedBMI >= 18.5 && roundedBMI <= 24.9) {
        category = BMICategory.NORMAL;
    } else if (roundedBMI >= 25.0 && roundedBMI <= 29.9) {
        category = BMICategory.OVERWEIGHT;
    } else if (roundedBMI >= 30.0 && roundedBMI <= 34.9) {
        category = BMICategory.OBESITY_I;
    } else if (roundedBMI >= 35.0 && roundedBMI <= 39.9) {
        category = BMICategory.OBESITY_II;
    } else {
        category = BMICategory.OBESITY_III;
    }

    return {
        score: roundedBMI,
        category: category
    };
}

module.exports = {
    BMICategory,
    calculateBMI
};