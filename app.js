// 主应用逻辑

let calculator;
let chart = null;

// 初始化应用
document.addEventListener('DOMContentLoaded', function() {
    calculator = new PurchasePowerCalculator();
    
    // 初始化年份选择器
    initializeYearSelector();
    
    // 绑定计算按钮事件
    document.getElementById('calculateBtn').addEventListener('click', handleCalculate);
    
    // 允许回车键触发计算
    document.getElementById('amount').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            handleCalculate();
        }
    });
});

// 初始化年份选择器
function initializeYearSelector() {
    const startYearSelect = document.getElementById('startYear');
    const availableYears = getAvailableYears();
    
    // 清空现有选项
    startYearSelect.innerHTML = '';
    
    // 添加年份选项（从1990到2023）
    availableYears.forEach(year => {
        if (year < 2024) {
            const option = document.createElement('option');
            option.value = year;
            option.textContent = year;
            if (year === 1990) {
                option.selected = true;
            }
            startYearSelect.appendChild(option);
        }
    });
}

// 处理计算
function handleCalculate() {
    const amount = parseFloat(document.getElementById('amount').value);
    const startYear = parseInt(document.getElementById('startYear').value);
    const endYear = parseInt(document.getElementById('endYear').value);
    
    // 验证输入
    if (!amount || amount <= 0) {
        alert('请输入有效的金额');
        return;
    }
    
    if (startYear >= endYear) {
        alert('起始年份必须小于结束年份');
        return;
    }
    
    // 执行计算
    const results = calculator.calculateAll(amount, startYear, endYear);
    
    // 显示结果
    displayResults(results);
    
    // 绘制图表
    drawChart(results);
    
    // 显示洞察
    displayInsights(results);
    
    // 显示结果区域
    document.getElementById('resultsSection').style.display = 'block';
    
    // 滚动到结果区域
    document.getElementById('resultsSection').scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start' 
    });
}

// 显示计算结果
function displayResults(results) {
    const { cash, sp500, gold, silver, currentAmount } = results;
    
    // 更新现金结果
    document.getElementById('cashValue').textContent = calculator.formatCurrency(cash);
    const cashChange = calculator.calculateChangePercent(currentAmount, cash);
    const cashChangeEl = document.getElementById('cashChange');
    cashChangeEl.textContent = `${cashChange >= 0 ? '+' : ''}${cashChange.toFixed(1)}%`;
    cashChangeEl.className = `change ${cashChange >= 0 ? 'positive' : 'negative'}`;
    
    // 更新SP500结果
    document.getElementById('sp500Value').textContent = calculator.formatCurrency(sp500);
    const sp500Change = calculator.calculateChangePercent(currentAmount, sp500);
    const sp500ChangeEl = document.getElementById('sp500Change');
    sp500ChangeEl.textContent = `${sp500Change >= 0 ? '+' : ''}${sp500Change.toFixed(1)}%`;
    sp500ChangeEl.className = `change ${sp500Change >= 0 ? 'positive' : 'negative'}`;
    
    // 更新黄金结果
    document.getElementById('goldValue').textContent = calculator.formatCurrency(gold);
    const goldChange = calculator.calculateChangePercent(currentAmount, gold);
    const goldChangeEl = document.getElementById('goldChange');
    goldChangeEl.textContent = `${goldChange >= 0 ? '+' : ''}${goldChange.toFixed(1)}%`;
    goldChangeEl.className = `change ${goldChange >= 0 ? 'positive' : 'negative'}`;
    
    // 更新白银结果
    document.getElementById('silverValue').textContent = calculator.formatCurrency(silver);
    const silverChange = calculator.calculateChangePercent(currentAmount, silver);
    const silverChangeEl = document.getElementById('silverChange');
    silverChangeEl.textContent = `${silverChange >= 0 ? '+' : ''}${silverChange.toFixed(1)}%`;
    silverChangeEl.className = `change ${silverChange >= 0 ? 'positive' : 'negative'}`;
}

// 绘制对比图表
function drawChart(results) {
    const ctx = document.getElementById('comparisonChart').getContext('2d');
    
    // 销毁现有图表
    if (chart) {
        chart.destroy();
    }
    
    const { cash, sp500, gold, silver, currentAmount } = results;
    
    // 准备数据
    const labels = ['现金', 'SP500', '黄金', '白银'];
    const values = [cash, sp500, gold, silver];
    const colors = ['#64748b', '#10b981', '#f59e0b', '#94a3b8'];
    
    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: `购买力 (${results.startYear}年等价美元)`,
                data: values,
                backgroundColor: colors,
                borderColor: colors.map(c => c.replace('0.8', '1')),
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const value = context.parsed.y;
                            return calculator.formatCurrency(value);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return calculator.formatCurrency(value);
                        }
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

// 显示洞察信息
function displayInsights(results) {
    const insights = calculator.generateInsights(results);
    const insightsContainer = document.getElementById('insights');
    
    insightsContainer.innerHTML = '';
    
    if (insights.length === 0) {
        insightsContainer.innerHTML = '<p>暂无洞察信息</p>';
        return;
    }
    
    insights.forEach(insight => {
        const insightEl = document.createElement('div');
        insightEl.className = 'insight-item';
        insightEl.textContent = insight.text;
        insightsContainer.appendChild(insightEl);
    });
}

