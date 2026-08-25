const brain = require('brain.js');

class MLService {
  constructor() {
    this.net = new brain.NeuralNetwork({ hiddenLayers: [4, 4] });
    this.isTrained = false;
    this.trainModel();
  }

  trainModel() {
    console.log("[ML Service] Training neural network model for economy prediction...");
    
    // Feature vector: [taxRate, hasHealthcare, hasSubsidy, satisfaction]
    // Labels: [expectedRevenueMultiplier, expectedSatisfactionDelta]
    
    // We normalize inputs (0 to 1)
    // taxRate: 0% to 40% -> divide by 40
    // satisfaction: 0 to 100 -> divide by 100
    
    const trainingData = [
      // High tax, no policies, low satisfaction -> low revenue, dropping satisfaction
      { input: [40/40, 0, 0, 20/100], output: [0.3, 0.1] },
      
      // High tax, healthcare, decent satisfaction -> decent revenue, stable satisfaction
      { input: [30/40, 1, 0, 60/100], output: [0.6, 0.5] },
      
      // Low tax, subsidies, high satisfaction -> high revenue multiplier, rising satisfaction
      { input: [10/40, 0, 1, 90/100], output: [0.9, 0.8] },
      
      // Medium tax, both policies, medium satisfaction -> optimal revenue
      { input: [20/40, 1, 1, 75/100], output: [1.0, 0.9] },

      // High tax, both policies, medium satisfaction -> high revenue, drops satisfaction
      { input: [35/40, 1, 1, 50/100], output: [0.8, 0.3] },
      
      // Very low tax, no policies, high satisfaction -> low revenue, rising satisfaction
      { input: [5/40, 0, 0, 80/100], output: [0.2, 0.9] }
    ];

    this.net.train(trainingData, {
      iterations: 5000,
      errorThresh: 0.005,
      log: false
    });

    console.log("[ML Service] Neural network training complete.");
    this.isTrained = true;
  }

  predictEconomy(taxRate, policies, satisfaction) {
    if (!this.isTrained) this.trainModel();

    // Parse inputs
    const normalizedTax = Math.min(Math.max(taxRate, 0), 40) / 40;
    const hasHealthcare = policies.includes('universal_healthcare') ? 1 : 0;
    const hasSubsidy = policies.includes('industry_subsidies') ? 1 : 0;
    const normalizedSat = Math.min(Math.max(satisfaction, 0), 100) / 100;

    const output = this.net.run([normalizedTax, hasHealthcare, hasSubsidy, normalizedSat]);
    
    // output[0] = revenue multiplier (0 to 1). We scale it so 1.0 is max theoretical efficiency.
    // output[1] = satisfaction delta indicator (0 to 1). <0.5 means satisfaction drops, >0.5 means it rises.
    
    const revenueMultiplier = output[0];
    
    // Map satisfaction output (0 to 1) to a delta (-5 to +5)
    const satisfactionDelta = (output[1] - 0.5) * 10;

    return {
      revenueMultiplier,
      satisfactionDelta
    };
  }
}

module.exports = new MLService();
