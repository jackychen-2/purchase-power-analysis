// 购买力计算器核心逻辑

class PurchasePowerCalculator {
    constructor() {
        this.currentAmount = 0;
        this.startYear = 1990;
        this.endYear = 2024;
    }

    /**
     * 计算现金的购买力（考虑通货膨胀）
     * @param {number} currentAmount - 当前金额
     * @param {number} startYear - 起始年份
     * @param {number} endYear - 结束年份
     * @returns {number} 起始年份的等价购买力
     */
    calculateCashPurchasingPower(currentAmount, startYear, endYear) {
        const startCPI = getData(startYear, 'cpi');
        const endCPI = getData(endYear, 'cpi');
        
        if (!startCPI || !endCPI) return null;
        
        // 购买力 = 当前金额 * (起始CPI / 结束CPI)
        return currentAmount * (startCPI / endCPI);
    }

    /**
     * 计算SP500投资的购买力
     * @param {number} currentAmount - 当前金额
     * @param {number} startYear - 起始年份
     * @param {number} endYear - 结束年份
     * @returns {number} 起始年份的等价购买力
     */
    calculateSP500PurchasingPower(currentAmount, startYear, endYear) {
        const startSP500 = getData(startYear, 'sp500');
        const endSP500 = getData(endYear, 'sp500');
        const startCPI = getData(startYear, 'cpi');
        const endCPI = getData(endYear, 'cpi');
        
        if (!startSP500 || !endSP500 || !startCPI || !endCPI) return null;
        
        // 1. 计算如果从起始年份投资SP500到现在会有多少
        const investmentValue = currentAmount * (endSP500 / startSP500);
        
        // 2. 将投资价值转换为起始年份的购买力（考虑通货膨胀）
        return investmentValue * (startCPI / endCPI);
    }

    /**
     * 计算黄金投资的购买力
     * @param {number} currentAmount - 当前金额
     * @param {number} startYear - 起始年份
     * @param {number} endYear - 结束年份
     * @returns {number} 起始年份的等价购买力
     */
    calculateGoldPurchasingPower(currentAmount, startYear, endYear) {
        const startGold = getData(startYear, 'gold');
        const endGold = getData(endYear, 'gold');
        const startCPI = getData(startYear, 'cpi');
        const endCPI = getData(endYear, 'cpi');
        
        if (!startGold || !endGold || !startCPI || !endCPI) return null;
        
        // 1. 计算如果从起始年份投资黄金到现在会有多少
        const investmentValue = currentAmount * (endGold / startGold);
        
        // 2. 将投资价值转换为起始年份的购买力（考虑通货膨胀）
        return investmentValue * (startCPI / endCPI);
    }

    /**
     * 计算白银投资的购买力
     * @param {number} currentAmount - 当前金额
     * @param {number} startYear - 起始年份
     * @param {number} endYear - 结束年份
     * @returns {number} 起始年份的等价购买力
     */
    calculateSilverPurchasingPower(currentAmount, startYear, endYear) {
        const startSilver = getData(startYear, 'silver');
        const endSilver = getData(endYear, 'silver');
        const startCPI = getData(startYear, 'cpi');
        const endCPI = getData(endYear, 'cpi');
        
        if (!startSilver || !endSilver || !startCPI || !endCPI) return null;
        
        // 1. 计算如果从起始年份投资白银到现在会有多少
        const investmentValue = currentAmount * (endSilver / startSilver);
        
        // 2. 将投资价值转换为起始年份的购买力（考虑通货膨胀）
        return investmentValue * (startCPI / endCPI);
    }

    /**
     * 计算所有资产类别的购买力
     * @param {number} currentAmount - 当前金额
     * @param {number} startYear - 起始年份
     * @param {number} endYear - 结束年份
     * @returns {object} 包含所有资产类别的购买力
     */
    calculateAll(currentAmount, startYear, endYear) {
        this.currentAmount = currentAmount;
        this.startYear = startYear;
        this.endYear = endYear;

        const cash = this.calculateCashPurchasingPower(currentAmount, startYear, endYear);
        const sp500 = this.calculateSP500PurchasingPower(currentAmount, startYear, endYear);
        const gold = this.calculateGoldPurchasingPower(currentAmount, startYear, endYear);
        const silver = this.calculateSilverPurchasingPower(currentAmount, startYear, endYear);

        return {
            cash: cash,
            sp500: sp500,
            gold: gold,
            silver: silver,
            currentAmount: currentAmount,
            startYear: startYear,
            endYear: endYear
        };
    }

    /**
     * 格式化货币显示
     * @param {number} amount - 金额
     * @returns {string} 格式化后的字符串
     */
    formatCurrency(amount) {
        if (amount === null || amount === undefined) return 'N/A';
        return new Intl.NumberFormat('zh-CN', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(amount);
    }

    /**
     * 计算变化百分比
     * @param {number} startValue - 起始值
     * @param {number} endValue - 结束值
     * @returns {number} 变化百分比
     */
    calculateChangePercent(startValue, endValue) {
        if (!startValue || startValue === 0) return 0;
        return ((endValue - startValue) / startValue) * 100;
    }

    /**
     * 生成洞察信息
     * @param {object} results - 计算结果
     * @returns {array} 洞察信息数组
     */
    generateInsights(results) {
        const insights = [];
        const { cash, sp500, gold, silver, currentAmount } = results;

        // 找出最佳和最差表现
        const assets = [
            { name: 'SP500', value: sp500 },
            { name: '黄金', value: gold },
            { name: '白银', value: silver },
            { name: '现金', value: cash }
        ].filter(a => a.value !== null);

        if (assets.length === 0) return insights;

        const sorted = [...assets].sort((a, b) => b.value - a.value);
        const best = sorted[0];
        const worst = sorted[sorted.length - 1];

        // 洞察1：最佳表现资产
        if (best.name !== '现金') {
            const multiplier = (best.value / currentAmount).toFixed(1);
            insights.push({
                type: 'success',
                text: `如果从${results.startYear}年投资${best.name}，你的${this.formatCurrency(currentAmount)}在今天相当于${this.formatCurrency(best.value)}的购买力，是现金的${multiplier}倍。`
            });
        }

        // 洞察2：通货膨胀影响
        const inflationLoss = ((currentAmount - cash) / currentAmount * 100).toFixed(1);
        insights.push({
            type: 'warning',
            text: `仅持有现金，你的购买力下降了约${inflationLoss}%，这显示了通货膨胀的长期影响。`
        });

        // 洞察3：资产对比
        if (sp500 && cash) {
            const sp500Advantage = ((sp500 - cash) / cash * 100).toFixed(0);
            insights.push({
                type: 'info',
                text: `SP500投资相比现金，购买力高出约${sp500Advantage}%，展示了长期股票投资的优势。`
            });
        }

        // 洞察4：贵金属表现
        if (gold && silver && cash) {
            const goldVsCash = ((gold - cash) / cash * 100).toFixed(0);
            const silverVsCash = ((silver - cash) / cash * 100).toFixed(0);
            insights.push({
                type: 'info',
                text: `贵金属作为通胀对冲工具：黄金购买力增加${goldVsCash}%，白银购买力增加${silverVsCash}%（相比现金）。`
            });
        }

        return insights;
    }
}

