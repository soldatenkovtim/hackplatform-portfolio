import { Course, Lesson, CourseCategory } from './types'

// Данные курсов
const courses: Course[] = [
  {
    id: 'algotrading-quantum',
    title: 'Limex Quantum Advanced Algorithmic Futures Trading Course',
    description: 'This course introduces you to algorithmic trading, guiding you through the development and implementation of trading strategies using simple examples.\n\nWhile no prior trading experience is required, a basic understanding of linear algebra, mathematical analysis, statistics, and programming (preferably Python) is recommended. By the end of the course, you will be equipped with the tools to independently create, test, and deploy your own trading strategies.\n\nInstead of offering secret indicators, we focus on detailed explanations of the methodologies we use in our research.',
    shortDescription: 'This course introduces you to algorithmic trading, guiding you through the development and implementation of trading strategies using simple examples.',
    category: 'Trading',
    level: 'intermediate',
    status: 'active',
    language: 'en',
    duration: '8 weeks',
    lessonsCount: 13,
    studentsCount: 0,
    rating: undefined,
    tags: ['algorithmic trading', 'quantum', 'Acme Exchange', 'Python', 'trading strategies', 'finance', 'futures'],
    startDate: '2026-03-19',
    author: 'Collab',
    imageUrl: '/new-icons/datasets.png',
  },
]

export function getAllCourses(): Course[] {
  return courses
}

export function getCourseById(id: string): Course | undefined {
  return courses.find((course) => course.id === id)
}

export function getCoursesByCategory(category: CourseCategory): Course[] {
  return courses.filter((course) => course.category === category)
}

export function getRelatedCourses(courseId: string, category: CourseCategory, limit: number = 3): Course[] {
  return courses
    .filter((course) => course.id !== courseId && course.category === category)
    .slice(0, limit)
}

// Данные уроков для курсов
const lessons: Lesson[] = [
  // Section 1: Lecture 1: Algorithmic Trend-Following
  {
    id: '1.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 1: Algorithmic Trend-Following',
    description: 'Introduction to algorithmic trend-following strategies',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Trend-following is a systematic trading approach that seeks to profit from sustained movements in asset prices by aligning positions with prevailing market trends. Unlike predictive models, it reacts to price behaviour, aiming to capture gains from both upward and downward momentum.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">This approach underpins many Commodity Trading Advisors (CTAs) and managed futures funds [1], which apply algorithmic rules to a wide range of markets. In this lecture, we'll outline the key steps in building a simple trend-following strategy for a single futures contract, focusing on logic, parameter optimisation, and performance evaluation.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Log returns</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let's consider a time series of logarithmic increments in the value of a financial asset:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            s<sub>t</sub> = ln(P<sub>t</sub> / P<sub>t-1</sub>)
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">where <em>t</em> represents the time index and <em>P<sub>t</sub></em> denotes the asset's price at time <em>t</em>. Logarithmic returns are preferred due to their additive property: to compute the total return over multiple periods, one simply sums the individual log returns. This contrasts with relative returns, which require the use of the compound interest formula:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            Standard return = ((P<sub>t</sub> - P<sub>t-1</sub>) / P<sub>t-1</sub>)
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">See the <a href="https://en.wikipedia.org/wiki/Compound_interest" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">compound interest formula</a>.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure below shows an example of logarithmic increments and price charts for the NQ synthetic continuous futures on the Nasdaq-100 index traded on the Chicago Mercantile Exchange (CME).</p>
        <div style="margin-top: 24px; margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/logreturns.png" 
            alt="Logarithmic returns and cumulative sum for NQ synthetic continuous futures" 
            style="width: 50%; max-width: 50%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Return calculation</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">We assume that the strategy determines the target position <em>p<sub>t</sub></em> based on the available time series data <em>s<sub>t</sub></em>, following a predefined set of rules. The target position refers to the number of lots to be bought or sold for the given financial asset at time <em>t</em>.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">For now, we do not address the problem of optimal execution of these positions. Instead, we simply assume that each change in position incurs a fixed transaction cost, denoted by <em>c</em>.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Thus, the logarithmic return of the strategy at time <em>t</em>, can be approximated as the product of the log return and the position held, minus the transaction cost incurred when the position changes.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The strategy's return at time <em>t</em> is defined by:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            r<sub>t</sub> = s<sub>t</sub>p<sub>t</sub> - c|p<sub>t</sub> - p<sub>t-1</sub>|
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">where <em>p<sub>t</sub></em> is the position at time <em>t</em>, <em>s<sub>t</sub></em> is the logarithmic return of the asset, and <em>c</em> is the fixed cost per trade.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Sharpe ratio</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">To evaluate and compare the performance of different strategies, we use the Sharpe ratio—a statistical measure that expresses the strategy's return relative to its risk. It is calculated as the ratio of the expected return to the standard deviation of returns:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            Ŝ = μ̂ / σ̂
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">where</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 12px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.1em; text-align: center; color: #FFF; margin: 0;">
            μ̂ = (Σ r<sub>t</sub>) / T,
          </p>
        </div>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.1em; text-align: center; color: #FFF; margin: 0;">
            σ̂ = √[(Σ (r<sub>t</sub> - μ̂)²) / (T - 1)]
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The Sharpe ratio, along with other key statistical performance metrics, will be explored in greater detail in the next section. As a rule of thumb, strategies with a higher Sharpe ratio are generally preferred, as they offer better risk-adjusted returns.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Example: The chart shows the cumulative log returns and annualised Sharpe ratios of 4 major US tech stocks.</p>
        <div style="margin-top: 24px; margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/sharperatio.png" 
            alt="Cumulative log returns and annualised Sharpe ratios of 4 major US tech stocks" 
            style="width: 50%; max-width: 50%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Defining the Trading Signal</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Developing an algorithmic strategy using the approach described above means finding a function that determines the target position, which maximizes the value of the Sharpe ratio estimate on a certain data sample.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let <em>L</em> be the maximum position we can open for this financial asset. The target position should be an integer number of lots from −<em>L</em> to <em>L</em>:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            p<sub>t</sub> = [max(-L, min(L, Signal<sub>t</sub>))]
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">where <em>Signal<sub>t</sub></em> is some function calculated based on previous logarithmic increments of the asset.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The square brackets indicate discarding the fractional part of the number. In the formula above they are responsible for trading only in whole lots.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As an example, consider the following parametric family of functions:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            Signal<sub>t</sub> = (ma(r<sub>t</sub>) / maVol(r<sub>t</sub>)) × (Scale / maVol(s<sub>t</sub>))
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">where <em>ma(r<sub>t</sub>)</em> is some <a href="https://en.wikipedia.org/wiki/Moving_average" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">weighted moving average</a> of logarithmic increments, and <em>maVol(.)</em> is some moving estimate of volatility.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The <em>Scale</em> parameter is responsible for choosing the average leverage. In the simple version (see Jupyter-notebook), we will only consider strategies with a limit on the maximum position equal to one lot. In this case, the <em>Scale</em> parameter sets the threshold values for opening a long or short position.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Parameter optimization</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Weighted moving averages are defined by different weighting functions. To avoid optimizing all weights separately, the type of moving averages can be fixed, and only the lengths of the periods over which these averages are calculated can be changed. Some parameters, to which the strategy indicators are not sensitive, can be fixed and not optimized.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Parameters will be optimized only on a "training sample" using a "grid search" method. For the specific trend strategy being used, two parameters are optimized: <em>Period</em>, which is defined as the averaging period of logarithmic price increments, and <em>Scale</em>.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure below illustrates the dependence of the Sharpe ratio on these two parameters (<em>Period</em> and <em>Scale</em>) based on the training sample.</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/parametroptimization.png" 
            alt="Dependence of Sharpe ratio on Period and Scale parameters" 
            style="width: 50%; max-width: 50%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Based on the statistics obtained from the training sample, we can choose the optimal set of parameters for the strategy. In our demonstrative case, we simply take the parameters at which the maximum value of the Sharpe ratio is achieved.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">We will evaluate the quality of the optimal strategy using a test sample — that part of the data that was not used in optimization.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Evaluating Strategy Performance</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 24px;">This figure shows the equity curve of the optimal strategy compared to the «buy and hold» strategy, as well as some calculated statistics for the optimal strategy.</p>
        
        <div style="margin-bottom: 24px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">Backtest of the optimal strategy:</p>
          <div style="display: flex; justify-content: center;">
            <img 
              src="/courses/evaluatingstrategyperformance 1.png" 
              alt="Backtest of the optimal strategy" 
              style="width: 50%; max-width: 50%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
            />
          </div>
        </div>
        
        <div style="margin-bottom: 24px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">Target position chart (minute timeframe):</p>
          <div style="display: flex; justify-content: center;">
            <img 
              src="/courses/evaluatingstrategyperformance 2.png" 
              alt="Target position chart (minute timeframe)" 
              style="width: 50%; max-width: 50%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
            />
          </div>
        </div>
        
        <div style="margin-bottom: 24px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">Momentum smile:</p>
          <div style="display: flex; justify-content: center;">
            <img 
              src="/courses/evaluatingstrategyperformance 3.png" 
              alt="Momentum smile" 
              style="width: 50%; max-width: 50%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
            />
          </div>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The figure above shows the values of three-day increments in the equity curve of the strategy depending on the corresponding price increments of the futures, as well as a graph of quadratic regression. A parabola of such quadratic regression for trend strategies, directed upward, is called the «momentum smile». You can read more about this in articles [1–3]. The «momentum smile» shows that trend strategies earn more on average during periods of increased volatility.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The attached file «at1.ipynb» contains the code for backtesting the considered strategy with detailed comments. To run the file, you need to install the latest version of Python, for example, using the Anaconda distribution, and also add missing packages using the pip installer. A file with logarithmic futures increments is also attached.</p>
      </div>
    `,
    order: 4,
    duration: '45 minutes',
  },
  {
    id: '1.3',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at1.ipynb)',
    description: 'Practical exercises with Jupyter Notebook',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here is the link to the supplementary jupyter-notebook file:</p>
        <p style="margin-bottom: 16px;">
          <a href="/courses/at1.ipynb" download="at1.ipynb" style="color: #A78BFA; text-decoration: underline; font-family: 'Inter', sans-serif; font-weight: 500;">CLICK HERE TO ACCESS THE FILE - at1.ipynb</a>
        </p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In these files, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
    `,
    order: 5,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at1.ipynb)',
        url: '/courses/at1.ipynb',
        type: 'code'
      }
    ],
  },
  {
    id: '2.4',
    courseId: 'algotrading-quantum',
    title: 'Test',
    description: 'Test your knowledge of Lecture 1',
    content: '<h2>Test</h2><p>Test your understanding of algorithmic trend-following.</p>',
    order: 6,
    duration: '30 minutes',
    test: {
      id: 'test-1.4',
      title: 'Test: Algorithmic Trend-Following',
      description: 'Test your knowledge of Lecture 1',
      passingScore: 70,
      questions: [
        {
          id: 'q1',
          type: 'single-choice',
          question: 'Let Pt, t = 1..T be a random time series corresponding to the prices of a financial instrument with P_0 = 1. And let the logarithmic returns st = ln(Pt/Pt−1) be independent random variables with normal distribution N (μ,σ²). What distribution will the random variable P_T have in this case?',
          options: [
            'N (μ,σ²)',
            'N (μT,σ²T²)',
            'lnN (μT,σ²T²) (lnN denotes a log-normal distribution)',
            'lnN (μT,σ²T)'
          ],
          correctAnswer: 'lnN (μT,σ²T)',
          explanation: 'Since log returns are normally distributed N(μ,σ²), the sum of T independent log returns follows N(μT, σ²T). The price P_T = exp(sum of log returns) follows a log-normal distribution lnN(μT, σ²T).',
          points: 10
        },
        {
          id: 'q2',
          type: 'single-choice',
          question: 'Let rt, t = 1..252 be a random time series corresponding to the absolute daily returns of a strategy for 1 year. And let rt be independent random variables with a normal distribution N (0.0001,0.0001). What is the approximate estimate of the annual Sharpe ratio based on daily data for the buy and hold strategy in this case?',
          options: [
            '0.16',
            '1',
            '1.6',
            '251/√252'
          ],
          correctAnswer: '0.16',
          explanation: 'Annual return = 0.0001 × 252 = 0.0252. Annual volatility = √0.0001 × √252 ≈ 0.159. Sharpe ratio = 0.0252 / 0.159 ≈ 0.16.',
          points: 10
        },
        {
          id: 'q3',
          type: 'single-choice',
          question: 'Based on the provided data and the Jupyter notebook, optimize the strategy. What is the approximate Sharpe ratio of the strategy with optimal parameters on the test sample?',
          options: [
            '-0.7',
            '0.7',
            '1.4',
            '2.1'
          ],
          correctAnswer: '1.4',
          explanation: 'According to the Jupyter notebook results, the Sharpe ratio on the test sample with optimal parameters (Period = 183, Scale = 0.0264) is approximately 1.38, which rounds to 1.4.',
          points: 10
        }
      ]
    }
  },
  // Section 2: Lecture 2: Evaluation of investment strategies
  {
    id: '2.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 2: Evaluation of investment strategies',
    description: 'Learn how to evaluate investment strategies',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">In the world of systematic trading and quantitative investing, building a strategy is only the beginning. What really distinguishes a viable strategy from a lucky streak is rigorous evaluation—the process of understanding how a strategy performs not just historically, but also under various statistical and market assumptions.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Quantitative analysis of investment strategies enables traders, portfolio managers, and firms to make data-driven decisions, optimise performance, and avoid costly mistakes. It transforms raw backtest data into actionable insight, helping us to understand not just how much a strategy earns, but how it earns—under what risks, frequencies, and market conditions.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The process typically begins by simulating trades using historical price data, applying a defined set of rules (the strategy), and then analysing the resulting equity curve—a time series of the strategy's cumulative returns. From this, we derive key performance metrics such as return, volatility, Sharpe ratio, drawdowns, and more.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Tools for Strategy Evaluation</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">There are numerous ready-made solutions for calculating various statistical indicators based on historical return data or backtest data. Popular options include:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin-bottom: 16px; padding-left: 20px;">
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">StrategyLab</strong> - Developed by our very own Limex team, a next-generation platform that empowers users to design, test, and deploy trading strategies using real market data. Built on the robust Zipline engine (originally at the heart of Quantopian), Ziplime extends its capabilities with AI-powered tools for coding and additional features such as fundamental and alternative data.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">pyfolio</strong> - Originally developed by the Quantopian team, this library automates the calculation and visualisation of common performance metrics. While Quantopian is no longer operational, the community-maintained fork pyfolio-reloaded remains widely used.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Backtrader</strong> – A flexible and feature-rich Python backtesting framework, well-suited to strategy development and evaluation.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Backtesting.py</strong> – A lightweight package ideal for rapid prototyping and educational use.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">QuantConnect (LEAN engine)</strong> – A professional-grade backtesting and live trading platform that supports multiple asset classes and integrates with a wide range of data sources and brokers.</li>
          <li>...</li>
        </ul>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Such packages model trades using historical prices and calculate statistical indicators based on the resulting equity curve.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">A typical example of a 'tear sheet' generated by the pyfolio framework is shown below:</p>
        <div style="margin-top: 24px; margin-bottom: 16px; display: flex; justify-content: center;">
          <img 
            src="/courses/strategy1.png" 
            alt="Pyfolio tear sheet example - Part 1" 
            style="width: 70%; max-width: 70%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <div style="margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/strategy2.png" 
            alt="Pyfolio tear sheet example - Part 2" 
            style="width: 70%; max-width: 70%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Key Performance Metrics in Quant Finance</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As you can see, the main statistics commonly used by investment managers include:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin-bottom: 16px; padding-left: 20px;">
          <li>Return</li>
          <li>Volatility</li>
          <li>Sharpe ratio</li>
          <li>Depth and duration of maximum drawdown</li>
          <li>Transaction costs</li>
          <li>Frequency of transactions</li>
          <li>etc.</li>
        </ul>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The purpose of this lecture is to examine some of these indicators in detail, along with the peculiarities of their statistical estimates.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">We assume that the reader is already familiar with the basic concepts of probability theory and statistics and has some experience working with time series. All the knowledge necessary for understanding the subsequent text can be found in the following books [1–5].</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Measuring Return and Volatility</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">We will use the following formal framework while discussing statistical indicators.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let <em>r</em> be a random variable with variance different from zero, representing the adjusted return of the strategy over a given time interval. The adjusted return refers to the growth of the strategy's equity curve minus the growth of the selected benchmark.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The expected return and volatility of the strategy are given by the following formulas:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            μ = 𝔼(r), &nbsp;&nbsp; σ = √Var(r)
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">where the operator 𝔼 denotes the mathematical expectation and Var denotes the variance of the random variable.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In practice, the values of expected returns and volatility are unknown, so various statistical estimates are used to approximate these values.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let r<sub>t</sub>, t = 1..T be a time series of strategy returns over T days. We introduce the following notations for the sample mean and standard deviation:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            μ̂ = (Σ r<sub>t</sub>) / T, &nbsp;&nbsp; σ̂ = √[(Σ (r<sub>t</sub> - μ̂)²) / (T - 1)]
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">If we assume that the time series of strategy returns is stationary, i.e., its distribution does not change with time, than <em>μ̂</em> and <em>σ̂</em> are unbiased and consistent estimates of <em>μ</em> and <em>σ</em>, respectively.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Note that stationarity assumption is never strictly fulfilled in practice, and the estimates lose their consistency in the sense of convergence in probability to the true value.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Understanding the Sharpe Ratio</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">One of the most commonly used measures of investment strategy performance is the Sharpe ratio, which is calculated as the ratio of the investment strategy's return to its risk. The Sharpe ratio is given by the formula:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.3em; text-align: center; color: #FFF; margin: 0;">
            S = μ / σ
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The value of the Sharpe ratio depends on the length of the time period over which the return is measured. In practice, the annualized Sharpe ratio is usually used, where this period is equal to one year.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">There are many formulas for obtaining a statistical estimate of the Sharpe ratio from a time series of daily equity returns. We will use a basic estimate of the annual Sharpe ratio of the following form:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.3em; text-align: center; color: #FFF; margin: 0;">
            Ŝ = (μ̂ / σ̂) × √T<sub>y</sub>
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">where T<sub>y</sub> represents the average number of trading days in a year.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">You can read about different types of assessments and their characteristics, for example, in the article [6]. We only note that the estimate we use is consistent, but biased.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Statistical Significance and Sampling Error</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Assuming that the returns r<sub>t</sub> are independently and identically normally distributed, the central limit theorem implies that the estimate Ŝ is asymptotically normally distributed:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            √(T / T<sub>y</sub>) × (Ŝ − S) → 𝒩(0, 1 + S² / 2)
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Thus, the root mean square error of the estimate decreases with increasing period under consideration in proportion to the root of the length of the period.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Therefore, for example, for a strategy with an estimated Sharpe ratio equal to one over a period T, we can reject the hypothesis that the true Sharpe ratio is actually equal to zero at the 5% significance level only if the length of the period exceeds 3 years.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In other words, a strategy with a true Sharpe ratio of zero can show an equity curve over a time period of 3 years such that the Sharpe ratio estimate will be greater than one with a probability of 5%.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Simulation-Based Evaluation of Strategy Risk</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Assuming the strategy has a given Sharpe ratio and that daily returns are normally distributed, it becomes possible to derive various characteristics of the resulting equity curve. However, it's important to acknowledge that the assumption of normally distributed returns is a strong one—and, in practice, is rarely satisfied.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">To explore this further, let us consider a strategy with an annual Sharpe ratio of one and normally distributed daily returns. Under these assumptions, we can simulate daily equity curves and examine the corresponding estimates of the annual Sharpe ratio.</p>
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; text-align: center; margin-bottom: 16px; font-style: italic;">Histogram for Sharpe ratio estimates:</p>
        <div style="margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/strategy3.png" 
            alt="Histogram for Sharpe ratio estimates" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Also, as an example, let us calculate the probability of loss for the strategy over a time period of T days under the above assumptions:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            P<sub>loss</sub>(T, S) = Φ(−μ/σ × √(T / T<sub>y</sub>))
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">where Φ(·) is the distribution function of a standard normal random variable.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Probability of negative returns depending on S and the period (in years):</h2>
        <div style="margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/strategy4.png" 
            alt="Probability of negative returns depending on S and the period" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In addition, examples of equity curves obtained during modeling and the corresponding distribution densities of the final income for different values of the Sharpe ratio S are shown in figure below:</p>
        <div style="margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/strategy5.png" 
            alt="Equity curves and distribution densities for different Sharpe ratios" 
            style="width: 70%; max-width: 70%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In cases where the distribution of returns is not normal, similar histograms and estimates can also be obtained using simulation. Formula (1) will only be true asymptotically for large T due to the central limit theorem.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Trade-Level Statistics</h2>
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">Evaluating strategy performance by analysing closed trades</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Often, along with indicators based on equity returns, various statistical characteristics of individual closed deals are also used. By long (short) closed deal we mean buy (sell) of a certain number of lots of a financial instrument, possibly synthetic, together with the subsequent reverse sell (buy) of the same number of lots. Main statistics are:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin-bottom: 16px; padding-left: 20px;">
          <li>profitability per deal,</li>
          <li>probability of a profitable deal</li>
          <li>average deal duration,</li>
          <li>etc.</li>
        </ul>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Statistical estimates calculated on strategy deals allow you to take into account the number of deals over a given time period. For strategies that make deals more frequently over the same time period, the significance of these estimates will be higher.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 24px;">These estimates can possess some predictive power only for a systematic trading strategy, where there is at least some justification for assuming that the distributions of various statistics of trades are stationary.</p>
        
        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.25em; margin-bottom: 12px; font-weight: 400;">Drawdown Metrics</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Drawdown at time T for a random time series of returns r<sub>t</sub> is a random variable. In practice, drawdown statistics over a given time interval are of significant interest. Analytical formulas for the size of the maximum drawdown can be found in the article [7]. We will focus on estimates that can be obtained using Monte Carlo simulations.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let the returns r<sub>t</sub> be independently and identically normally distributed, with the simulated strategy having a Sharpe ratio of one and an annual volatility of 10%. Figure below presents the average dependencies of the size and duration of the maximum drawdown on the time period T.</p>
        <div style="margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/strategy6.png" 
            alt="Maximum drawdown size and duration dependencies" 
            style="width: 70%; max-width: 70%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In accordance with the results given in [7], for short periods, the depth of the maximum drawdown increases in proportion to the square root of the period length, while for long periods, it increases proportionally to the logarithm of the period length.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Turnover and Transaction Costs</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The trader incurs exchange and brokerage commissions while executing each order. Additionally, while taking the target position, the transaction prices may differ from the best prices on the exchange at the time the signal to enter this position is received. Consequently, transaction costs inevitably arise whenever the strategy's position changes.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">These costs depend on several factors: broker and exchange fees, position size, order placement logic, connection speed, parameters and liquidity of the financial instrument, etc.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Trading strategies are often particularly sensitive to transaction costs.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">We will not delve deeply into predicting transaction costs for trading strategies here. For strategies that are not highly sensitive to the speed of processing and sending orders, one can roughly approximate the transaction costs by assuming a constant cost per transaction during modeling. For instance, you could include the size of exchange and brokerage fees as well as a few additional price steps to account for slippage.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Summary and Limitations of Quantitative Metrics</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In the quantitative analysis of investment strategies, a large number of assumptions are often made about the properties of random processes corresponding to the dynamics of asset prices and returns of the trading strategy. In reality, these assumptions are not met. Nevertheless, the resulting statistical estimates can be useful if used correctly.</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin-bottom: 16px; padding-left: 20px;">
          <li style="margin-bottom: 8px;">The root mean square error in estimating the Sharpe ratio is inversely proportional to the root of the length of the time period.</li>
          <li style="margin-bottom: 8px;">The mathematical expectation of the depth of the maximum drawdown with a positive expected return grows asymptotically logarithmically with increasing time period of trading.</li>
          <li style="margin-bottom: 8px;">Transaction costs have a significant impact on the profitability of the strategy. For strategies that are not sensitive to the speed of order forwarding, it is possible to roughly estimate fixed transaction costs for each transaction during backtests.</li>
        </ul>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Under various assumptions about the properties of the time series corresponding to daily gains, it is possible to model equity curves and obtain estimates for many statistical indicators.</p>
      </div>
    `,
    order: 7,
    duration: '50 minutes',
  },
  {
    id: '3.2',
    courseId: 'algotrading-quantum',
    title: 'Test',
    description: 'Test your knowledge of Lecture 2',
    content: '<h2>Test</h2><p>Test your understanding of strategy evaluation.</p>',
    order: 8,
    duration: '30 minutes',
    test: {
      id: 'test-3.2',
      title: 'Test',
      description: 'Test your knowledge of Lecture 2',
      passingScore: 70,
      questions: [
        {
          id: 'q1',
          type: 'single-choice',
          question: 'Suppose the strategy had a Sharpe ratio of 1 in the first half of the considered period and 0.5 in the second half. What is the maximum value of the Sharpe ratio that can be observed over the entire considered period?',
          options: [
            '0.5',
            '1',
            'the square root of (7/13)',
            '1.5'
          ],
          correctAnswer: 'the square root of (7/13)',
          explanation: 'When combining two periods with different Sharpe ratios, the overall Sharpe ratio depends on the correlation structure and cannot simply be averaged. The maximum value √(7/13) ≈ 0.73 is derived from the mathematical properties of combining returns over time periods.',
          points: 10
        },
        {
          id: 'q2',
          type: 'single-choice',
          question: 'Suppose there is an equally weighted portfolio of 10 different strategies, each of which has a Sharpe ratio of 1. Suppose all strategies have the same return volatility, and all pairwise correlations between strategies are 0.1. What is the approximate Sharpe ratio of such a portfolio?',
          options: [
            '0.7',
            '1.8',
            '2.3',
            '3.2'
          ],
          correctAnswer: '2.3',
          explanation: 'For a portfolio of n strategies with equal volatility σ, correlation ρ, and individual Sharpe ratio SR, the portfolio Sharpe ratio is SR × √(n / (1 + (n-1)×ρ)). With n=10, ρ=0.1, SR=1: √(10 / (1 + 9×0.1)) = √(10/1.9) ≈ 2.3.',
          points: 10
        },
        {
          id: 'q3',
          type: 'single-choice',
          question: 'Suppose a strategy has an estimated Sharpe ratio of 2 over a track record of 2 years. What is the lower bound of the confidence interval for the true value of the Sharpe ratio at a 95% confidence level (use an asymptotic estimate assuming iid and normal returns)?',
          options: [
            '-0.4',
            '0.8',
            '1.6'
          ],
          correctAnswer: '-0.4',
          explanation: 'The standard error of the Sharpe ratio estimate is approximately √((1 + SR²/2) / T) where T is in years. For SR=2, T=2: SE ≈ √((1 + 2)/2) ≈ 1.22. The 95% CI lower bound is 2 - 1.96×1.22 ≈ -0.4.',
          points: 10
        }
      ]
    }
  },
  // Section 3: Lecture 3: Data preparation
  {
    id: '4.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 3: Data preparation',
    description: 'Learn how to prepare data for algorithmic trading',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Data preparation is a foundation for developing robust algorithmic trading strategies. In this lecture, we'll explore key techniques including synchronising data from multiple sources, building synthetic continuous futures contracts, and applying different methods for aggregating exchange data.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Synchronising Time Series Data</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Historical market data across different instruments often come with timestamps in varying time zones. Real-time data streams from multiple sources also introduce inconsistencies due to differing arrival delays. For accurate backtesting, it's essential to account for these temporal discrepancies to prevent look-ahead bias and ensure that strategies are evaluated under realistic conditions.</p>

        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.2em; margin-bottom: 12px; margin-top: 20px; font-weight: 400;">Standardizing Timestamps to UTC</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">One of the tasks is to standardize all timestamps to a single time zone. Typically, Coordinated Universal Time (UTC) is used. This avoids confusion associated with daylight saving time changes. To convert timestamps to UTC, it is recommended to use readymade libraries, such as <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">zoneinfo</code> in Python. These libraries take into account all nuances of daylight saving time transitions and ensure correct transformation of temporal data.</p>

        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.2em; margin-bottom: 12px; margin-top: 20px; font-weight: 400;">Data Arrival Order in Backtesting</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When backtesting strategies, it is essential to consider the order in which data arrives at the trading server. This prevents situations where the tested strategy uses data that would not have been available at the decision-making moment in real time. Historical data should be processed to simulate real conditions of data arrival. It is usually assumed that data corresponding to time step <em>t</em> becomes available before data for time step <em>(t + 1)</em> arrives.</p>

        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.2em; margin-bottom: 12px; margin-top: 20px; font-weight: 400;">Modelling Latency</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In live trading environments, data from different sources arrive at varying speeds. To model these conditions accurately in backtests, it's crucial to understand the typical latency associated with each data type. For example, price quotes may experience only a few milliseconds of delay, while news feeds often lag by several seconds or more. Accounting for these differences helps ensure realistic and reliable strategy evaluation.</p>

        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.2em; margin-bottom: 12px; margin-top: 20px; font-weight: 400;">Order Execution Delays</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When testing strategies, it is also necessary to account for delays associated with order submission and execution. For example, order submission can be modeled so that the position is only established on the next bar. This considers the round-trip delay of the orders.</p>

        <div style="background-color: rgba(167, 139, 250, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #A78BFA; margin-top: 20px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">Key Takeaway:</strong> Considering time zones and delays in backtesting trading strategies is critically important for obtaining reliable results. Standardizing all data to UTC, modelling delays, and correct order execution help prevent "look-ahead bias" and make backtesting conditions closer to real market conditions.</p>
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Constructing Continuous Futures Contracts</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The unique characteristic of the futures market is that all contracts have a fixed expiration date, after which trading in that specific contract ceases. Upon contract expiration, a trader holding an open position in a deliverable contract assumes the obligation to either deliver or accept delivery. In the case of a cash-settled futures contract, the trader's account is credited or debited with the cash equivalent of the position's value in the underlying asset at that moment (the exact price is determined by a predefined algorithm).</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Typically, liquidity transitions from one contract to the next on the expiration day of the first contract or several trading days prior.</p>

        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px; font-weight: 500;">Daily turnover for ESH4 (lots):</p>
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/datapreparation.png" alt="Daily turnover for ESH4" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Rolling Futures: Methods and Caveats</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When backtesting strategies on futures, one can perform tests on each contract individually and then compile a combined equity curve across multiple contracts. Alternatively, testing can be done on a synthetic instrument—constructed from rolled-over futures—where, at the points of expiration, trades are added to close the position at the price of the old contract and reopen it at the price of the new contract.</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">However, using rolled-over price series can be problematic for calculating many indicators, such as moving averages, due to sharp price jumps at rollovers. These jumps are absent in the original contracts themselves and are simply due to contango or backwardation between different contracts. One cannot profit from this price behavior artifact by opening a position just before the jump and closing it immediately after.</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">To accurately calculate indicators on rolled data, one can adjust prices by the amount of contango/backwardation. There are various algorithms for doing this, but it is essential to remember that such adjustments alter the relative price levels between instruments. Moreover, simple adjustment by the price difference of two contracts can lead to negative prices after several rollovers. Adjusting prices by the relative change is an alternative, but this changes, for example, the contract's tick size. Ultimately, each strategy must be approached wisely regarding data rollover methodologies.</p>

        <div style="background-color: rgba(52, 211, 153, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #34D399; margin-top: 16px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">Tip:</strong> For strategies that use only price returns, there are no issues with price jumps. One simply needs to calculate the returns on the original contracts first and then roll the data.</p>
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Futures Rolling Algorithm</h2>
        
        <ol style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin-bottom: 16px; padding-left: 20px;">
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Compute daily volume time series</strong> for each contract on the chosen underlying asset.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Determine rollover dates.</strong> Two adjacent contracts are rolled over on the first day when the previous contract's volume is less than the next contract's. The rollover occurs at 00:00 the next day, but no later than the expiration day of the previous contract. Exclude holidays, pre-holiday days, and other anomalous days where trading volumes are significantly lower, and the volume crossover is not indicative.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Roll price time series</strong> and ensure the backtester retains access to expiration dates. This is necessary to add trades that close and reopen positions on the new contract to correctly handle contango (backwardation).</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Calculate returns</strong> (and/or logarithmic returns) separately for each contract's time series and roll them in a manner similar to price time series.</li>
        </ol>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The figure below shows the daily volumes for several ES futures contracts and their corresponding rollover dates calculated by the above algorithm:</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/dataprep2.png" alt="Daily volumes for ES futures contracts" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">And here is the price series of the rolled-over future:</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/dataprep1.png" alt="Price series of rolled-over future" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Data Aggregation Methods</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">From OHLC bars of a smaller timeframe, one can always construct equivalent bars for a larger timeframe.</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Besides the standard method of forming bars with a fixed timeframe, there are many other ways to aggregate tick data. We will not delve into these methods in detail, as relevant information can be found in other sources. However, it is important to note that alternative data aggregation methods can be useful when testing a strategy.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Preprocessing: Normalisation and Outlier Handling</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When using data within a strategy to calculate trading signals, it is often beneficial to preprocess time series, such as normalizing and handling outliers.</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">If the preprocessing procedure is fixed and does not change from strategy to strategy, it can be moved outside the strategy code. This will save computational resources, as the preprocessing can be performed only once instead of within every backtest of each strategy.</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Additionally, when using fixed indicators (signals, features), their time series can also be calculated in advance and stored in a separate database. Strategies can then simply query the indicator values from the database as needed.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Using Precomputed Signals and External Data Sources</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Various online platforms provide access to extensive databases of ready-made indicators. For example, the Limex Data Hub service contains numerous signals for US stocks covering the time period from 2001.</p>

        <div style="background-color: rgba(251, 191, 36, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #FBBF24; margin-top: 16px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">⚠️ Caution:</strong> When using ready-made signal services for backtests, it is crucial to be extremely careful. It is necessary to check for the absence of look-ahead bias, account for survivorship bias when working with the signal database, and ensure that the signal calculation formula and the data source for its calculation remain consistent.</p>
        </div>
      </div>

      <div style="background: linear-gradient(135deg, rgba(254, 218, 59, 0.1) 0%, rgba(239, 85, 65, 0.1) 50%, rgba(128, 31, 219, 0.1) 100%); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.15);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">📋 Summary: Best Practices in Data Preparation</h2>
        
        <p style="color: rgba(255, 255, 255, 0.85); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">Data preparation is crucial for algorithmic trading strategies, involving synchronization of data, construction of continuous futures, and aggregation of tick data. Ensuring all timestamps are standardised—typically to Universal Time (UTC)—and accurately modelling real-world delays is essential to eliminate look-ahead bias and preserve the integrity of backtests.</p>
      </div>
    `,
    order: 9,
    duration: '45 minutes',
  },
  {
    id: '4.2',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at3.ipynb)',
    description: 'Practical exercises with data preparation',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 20px;">Here is the link to the supplementary jupyter-notebook file:</p>
        
        <a href="/courses/at3.ipynb" download="at3.ipynb" style="display: inline-flex; align-items: center; gap: 10px; padding: 16px 24px; background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%); border-radius: 12px; color: #FFF; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 1rem; transition: opacity 0.2s;">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
          CLICK HERE TO ACCESS THE FILE - at3.ipynb
        </a>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-top: 20px;">In these files, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
    `,
    order: 10,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at3.ipynb)',
        url: '/courses/at3.ipynb',
        type: 'code'
      }
    ],
  },
  {
    id: '4.3',
    courseId: 'algotrading-quantum',
    title: 'Test',
    description: 'Test your knowledge of Lecture 3',
    content: '<h2>Test</h2><p>Test your understanding of data preparation.</p>',
    order: 11,
    duration: '30 minutes',
    test: {
      id: 'test-4.3',
      title: 'Test',
      description: 'Test your knowledge of Lecture 3',
      passingScore: 70,
      questions: [
        {
          id: 'q1',
          type: 'single-choice',
          question: 'Add to the continuous futures construction algorithm code the calculation of the contango (or backwardation) value at the moments of rollovers. What was the approximate value of the contango at the rollover of futures NQH1 and NQM1?',
          options: [
            '0.1%',
            '0.25%',
            '0.5%',
            '1.0%'
          ],
          correctAnswer: '0.1%',
          explanation: 'The contango value at the rollover of NQH1 and NQM1 futures was approximately 0.1%, which represents the price difference between the expiring and the next contract.',
          points: 10
        },
        {
          id: 'q2',
          type: 'single-choice',
          question: 'What was the approximate average daily turnover in lots for the continuous futures?',
          options: [
            '4 * 10^2',
            '4 * 10^3',
            '4 * 10^4',
            '4 * 10^5'
          ],
          correctAnswer: '4 * 10^5',
          explanation: 'The approximate average daily turnover for continuous futures is around 4 * 10^5 (400,000) lots, reflecting the high liquidity of major index futures markets.',
          points: 10
        }
      ]
    }
  },
  // Section 4: Lecture 4: Optimizing Parameters
  {
    id: '5.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 4-1: Optimizing Parameters',
    description: 'Introduction to parameter optimization',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In algorithmic trading, selecting the right model parameters can make the difference between a profitable strategy and a losing one. But as the number of parameters increases, the task of finding the optimal combination quickly becomes computationally overwhelming. In this lecture, we explore how to optimise strategy parameters efficiently—without falling into the trap of overfitting or excessive computation.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">We'll discuss the limits of exhaustive grid search, introduce smarter stochastic methods, and show how techniques like Ridge regression and stochastic gradient descent can be applied in practice. Along the way, we'll also look at how model complexity interacts with data size, and when more parameters might actually lead to better performance.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">The Grid Search Bottleneck: Scaling Challenges with More Parameters</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When developing algorithmic strategies with a large number of parameters, the exhaustive grid search method becomes impractical due to the exponential growth of the grid size as the number of parameters increases.</p>
        
        <div style="background-color: rgba(167, 139, 250, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #A78BFA; margin-bottom: 16px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">Example:</strong> We need to perform K² backtests when using an exhaustive grid search for two parameters with a fixed grid of K values for each parameter. With K = 10, that's 100 backtests. However, if we need to optimize over 12 parameters, we end up with K¹² backtests, which for K = 10 turns into a <strong>trillion (10¹²)</strong> backtests. Solving such a problem directly becomes challenging, even with the possibility of using parallel computing.</p>
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Avoiding Overfitting and Managing Model Complexity</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Besides selecting the optimal values for model parameters, it is also important to monitor the complexity of the model itself and its tendency to overfit. For these purposes we will use various forms of <strong style="color: #FFF;">cross-validation</strong>.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Instead of an exhaustive search, we will almost always use stochastic optimization methods, primarily random search methods and stochastic gradient descent methods (for smooth functions).</p>

        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.2em; margin-bottom: 12px; margin-top: 20px; font-weight: 400;">Two Perspectives on Model Complexity</h3>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When it comes to model complexity in algorithmic trading, there are two points of view:</p>
        
        <div style="display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 16px;">
          <div style="flex: 1; min-width: 280px; background-color: rgba(239, 68, 68, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #EF4444;">
            <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">View 1: Simpler is Better</strong><br/>Simpler models with fewer parameters are preferable, as they are less prone to overfitting—a crucial concern given the high noise and low signal in most market data.</p>
          </div>
          <div style="flex: 1; min-width: 280px; background-color: rgba(52, 211, 153, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #34D399;">
            <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">View 2: Over-parameterisation Can Work</strong><br/>Supported by recent research [1], over-parameterised models can actually perform better, provided there is sufficient training data. Complexity becomes a potential strength—if managed properly.</p>
          </div>
        </div>

        <div style="background-color: rgba(251, 191, 36, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #FBBF24;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">Key Insight:</strong> Using cross-validation in model optimization somewhat controls overfitting and regulates model complexity. In other words, it is not a problem to use large and complex models as long as you can control the degree of overfitting.</p>
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Smooth Functions and Gradient Descent</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When optimising strategy parameters, we often use the <strong style="color: #FFF;">Sharpe ratio</strong>—or a similar statistic derived from the equity curve—as the objective function. However, the Sharpe ratio typically depends on the parameters in a non-smooth way. Even small changes in parameter values can lead to significant shifts in trading behaviour, such as trades appearing or disappearing entirely, which causes sudden jumps in the objective function.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As a result, optimisation methods that assume a smooth objective function are not well suited to this problem.</p>

        <div style="background-color: rgba(167, 139, 250, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #A78BFA;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">Practical Workaround:</strong> To work around this, we often reformulate the optimisation task using alternative, smoother objective functions. The Sharpe ratio can then be used only as an additional metric to assess the final quality of the model.</p>
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">A Practical Example: Linear Combination of Moving Averages</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let's illustrate this idea with an example. In the trend-following strategy from the first lecture, we used a normalized moving average of returns as the strategy signal. Let's consider a slightly different yet similar model where the signal is calculated as a linear combination of several moving averages with different periods:</p>
        
        <div style="background-color: rgba(255, 255, 255, 0.03); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 16px; border: 1px solid rgba(255, 255, 255, 0.08);">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin: 0;">ŷ(t) = Σᵢ wᵢxᵢ(t)</p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">Here, <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">xᵢ(t)</code> denotes different moving averages. Naturally, besides moving averages, any accessible features can be used.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Regularisation, Normalisation, and Feature Scaling</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will determine the weights <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">wᵢ</code> in the model using linear regression with <strong style="color: #FFF;">L2 regularization</strong>, also known as <strong style="color: #FFF;">Ridge regression</strong>, which in turn is a special case of Tikhonov regularization.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As the target variable <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">y(t)</code>, we take the volatility-normalized return of the futures contract on the next bar.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In this formulation, we will minimize the following loss function, which depends on the weights wᵢ:</p>
        
        <div style="background-color: rgba(255, 255, 255, 0.03); padding: 20px; border-radius: 8px; text-align: center; margin-bottom: 16px; border: 1px solid rgba(255, 255, 255, 0.08);">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin: 0;">L = (1/T) Σₜ (Σᵢ wᵢxᵢ(t) − y(t))² + α Σᵢ wᵢ²</p>
        </div>

        <div style="background-color: rgba(251, 191, 36, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #FBBF24; margin-bottom: 16px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">⚠️ Important:</strong> When using regularization, it is crucial to normalize the features and the target variable so that their values are of the same scale. Otherwise, the weights corresponding to different features will be penalized differently by regularization. The smaller the characteristic scale of a specific feature, the more its weight will be penalized in the model.</p>
        </div>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The loss function L smoothly depends on each weight wᵢ. And we used the <strong style="color: #FFF;">SAGA stochastic gradient descent</strong> optimization algorithm for solving the regression problem in the attached jupyter-notebook. The sklearn package we use also implements other optimization algorithms.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">In general, the Ridge regression problem has an analytical solution, but this solution involves matrix inversion. For large datasets stochastic gradient descent algorithms are computationally more advantageous. Actually the choice of the appropriate algorithm depends on the task. We do not dwell on this in detail, and the interested reader can begin exploring this topic with books [2,3].</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Strategy with Return Prediction</h2>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/optimizing1.png" alt="Strategy with return prediction" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The equity curve of such a strategy on the NQ futures contract is shown in figure below.</p>
        
        <div style="background-color: rgba(251, 191, 36, 0.1); padding: 12px 16px; border-radius: 8px; border-left: 3px solid #FBBF24; margin-bottom: 16px;">
          <p style="color: rgba(255, 255, 255, 0.8); font-family: 'Inter', sans-serif; font-size: 0.9em; line-height: 1.5; margin: 0; font-style: italic;">Note: The backtest is shown for illustration purposes only and needs further investigation for overfitting and stability.</p>
        </div>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/optimizing2.png" alt="Equity curve of strategy on NQ futures" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Direct generalizations of this model can use arbitrary features and arbitrary regression models, including deep learning models.</p>

        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure below shows the dependence of model weights on the magnitude of the regularization parameter.</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/optimizing3.png" alt="Dependence of model weights on regularization parameter" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>
    `,
    order: 12,
    duration: '40 minutes',
  },
  {
    id: '5.2',
    courseId: 'algotrading-quantum',
    title: 'Lecture 4-2: Optimization and Walk-Forward',
    description: 'Advanced optimization techniques',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">When directly optimizing the parameters and hyperparameters of algorithmic strategies, we primarily use <strong style="color: #FFF;">stochastic gradient-free methods</strong>, as the objective function is generally not smooth and the parameter space is large.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Using Optuna for Strategy Optimization</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">A good collection of sources on gradient-free optimization methods can be found in the references list at the end of the article [4], written by the authors of the python package <strong style="color: #FFF;">Optuna</strong>. This package implements many modern algorithms, has sufficiently detailed documentation, and we often use the methods of this package in our research.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Expanding the Trend-Following Strategy</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let's consider the trend-following strategy from the first lecture, but now we will optimize a larger number of parameters. We will not fix the periods for calculating volatilities, the smoothing period of the position, and the maximum position size.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">We will also add a binary parameter, <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">reverse</code>, which allows changing the sign of the target position to the opposite. For optimization, we will use the stochastic <strong style="color: #FFF;">TPE sampling method</strong> [5].</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Visualising Optimization Results</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The Optuna package allows us to immediately plot the history of the objective function values, in our case, the strategy's Sharpe ratio, during optimization:</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward1.png" alt="Optimization history - Sharpe ratio" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We can also rank our parameters by importance. The algorithm for determining parameter importance is described in [6]:</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward2.png" alt="Parameter importance ranking" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 0;">For any pair of parameters, we can plot a graph showing the dependence of the objective function on them.</p>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Parameter Relationship Contour Plots</h2>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The parameter relationship (<code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">vol_period_1</code> and <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">vol_period_2</code>) as contour plot:</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward3.png" alt="Contour plot: vol_period_1 vs vol_period_2" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The parameter relationship (<code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">scale</code> and <code style="background-color: rgba(255, 255, 255, 0.1); padding: 2px 6px; border-radius: 4px; color: #FFF;">period</code>) as contour plot:</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward4.png" alt="Contour plot: scale vs period" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction to Walk-Forward Optimization</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure below shows the out-of-sample equity curve obtained using the parameter stochastic optimization algorithm and the walk forward approach described in the next section.</p>
        
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px; font-weight: 500;">Walk-forward out of sample with stochastic optimization on NQ futures (Sharpe ratio = 1.7):</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward5.png" alt="Walk-forward out of sample equity curve" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Walk Forward Algorithm Explained</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">When optimizing the parameters of algorithmic strategies, working with time series has its peculiarities compared to classical data analysis tasks. All used data have timestamps and are ordered chronologically. It is critically important to <strong style="color: #FFF;">prevent peeking into the future</strong> during training.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Therefore, instead of the standard K-fold cross-validation algorithm and its randomized modification, the <strong style="color: #FFF;">walk-forward optimization method</strong> [7] is typically used for parameter optimization. Figure below schematically illustrates different methods of forming training, testing, and validation data sets for different cross-validation algorithms: K-fold, recursive time-ordered, walk-forward.</p>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward6.png" alt="K-fold cross-validation" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;" />
        </div>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward7.png" alt="Recursive time-ordered cross-validation" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;" />
        </div>
        
        <div style="margin: 20px 0; text-align: center;">
          <img src="/courses/Walk-Forward8.png" alt="Walk-forward cross-validation" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <div style="background-color: rgba(167, 139, 250, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #A78BFA; margin-top: 16px;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The chart above is taken from our lecture notebook and illustrates the core technique used to evaluate algorithmic trading strategies: <strong style="color: #FFF;">walk-forward optimization</strong>. The principle is similar to that used in classical data science — parameters are optimised on one portion of the dataset and validated on another — but with a key difference: the data must respect its chronological order.</p>
        </div>
      </div>

      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Walk Forward Optimization Algorithm</h2>
        
        <ol style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin-bottom: 16px; padding-left: 20px;">
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Split the original data</strong> into multiple pairs of training and testing sets (see illustration). By training set, we actually mean both the training data (<span style="color: #A78BFA;">blue color</span> in the illustration) and the validation data (<span style="color: #34D399;">green color</span>). The testing sets are marked in <span style="color: #F97316;">orange</span>.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">For each pair</strong> of training and testing sets, optimize on the training set and build the out-of-sample equity curve on the testing set.</li>
          <li style="margin-bottom: 12px;"><strong style="color: #FFF;">Concatenate together</strong> all the out-of-sample equity curves into one time series. Calculate the necessary statistics.</li>
        </ol>

        <div style="background-color: rgba(52, 211, 153, 0.1); padding: 16px; border-radius: 8px; border-left: 3px solid #34D399;">
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;"><strong style="color: #FFF;">Note:</strong> This algorithm has only two hyperparameters, which are fixed in advance: the sizes of the training and test sets. All other parameters are optimized at each step of the walk forward cross-validation.</p>
        </div>
      </div>
    `,
    order: 13,
    duration: '45 minutes',
  },
  {
    id: '5.3',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebooks (at4_1.ipynb & at4_2.ipynb)',
    description: 'Practical exercises with parameter optimization',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 20px;">Here are the links to the supplementary jupyter-notebook files:</p>
        
        <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px;">
          <a href="/courses/at4_1.ipynb" download="at4_1.ipynb" style="display: inline-flex; align-items: center; gap: 10px; padding: 16px 24px; background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%); border-radius: 12px; color: #FFF; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 1rem; transition: opacity 0.2s; width: fit-content;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            CLICK HERE TO ACCESS THE FILE - at4_1.ipynb
          </a>
          
          <a href="/courses/at4_2.ipynb" download="at4_2.ipynb" style="display: inline-flex; align-items: center; gap: 10px; padding: 16px 24px; background: linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%); border-radius: 12px; color: #FFF; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 600; font-size: 1rem; transition: opacity 0.2s; width: fit-content;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            CLICK HERE TO ACCESS THE FILE - at4_2.ipynb
          </a>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In these files, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
    `,
    order: 14,
    duration: '75 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at4_1.ipynb)',
        url: '/courses/at4_1.ipynb',
        type: 'code'
      },
      {
        title: 'Jupyter Notebook (at4_2.ipynb)',
        url: '/courses/at4_2.ipynb',
        type: 'code'
      }
    ],
  },
  {
    id: '5.4',
    courseId: 'algotrading-quantum',
    title: 'Test',
    description: 'Test your knowledge of Lecture 4',
    content: '<h2>Test</h2><p>Test your understanding of parameter optimization.</p>',
    order: 15,
    duration: '30 minutes',
    test: {
      id: 'test-5.4',
      title: 'Test',
      description: 'Test your knowledge of Lecture 4',
      passingScore: 70,
      questions: [
        {
          id: 'q1',
          type: 'single-choice',
          question: 'Run the backtest code for the strategy using a linear model. What Sharpe ratio is obtained on the test sample?',
          options: [
            '0.0%',
            '0.7%',
            '1.4%',
            '2.1%'
          ],
          correctAnswer: '0.0%',
          explanation: 'Running the backtest code for the linear model strategy yields a Sharpe ratio of approximately 0.0% on the test sample, indicating the model does not generate significant alpha without further optimization.',
          points: 10
        },
        {
          id: 'q2',
          type: 'single-choice',
          question: 'How many separate optimization tasks need to be solved in the walk-forward algorithm if the training sample size is 500 days, the test sample size is 50 days, and the entire sample contains data for 1000 days?',
          options: [
            '1',
            '10',
            '20',
            '100'
          ],
          correctAnswer: '10',
          explanation: 'The number of optimization tasks = (Total days - Training days) / Test days = (1000 - 500) / 50 = 10 separate optimization tasks.',
          points: 10
        },
        {
          id: 'q3',
          type: 'single-choice',
          question: 'Which of the following functions does not exist? (Construct explicit examples for the other options)',
          options: [
            'A smooth function f : R→R, having an infinite number of minima and maxima',
            'A smooth function f : R→R, having an infinite number of minima and no maxima',
            'A smooth function f : R²→R², having an infinite number of minima and maxima',
            'A smooth function f : R²→R², having an infinite number of minima and no maxima'
          ],
          correctAnswer: 'A smooth function f : R→R, having an infinite number of minima and no maxima',
          explanation: 'For a smooth function f : R→R, if there are infinitely many local minima, there must be local maxima between them (by Rolle\'s theorem). Therefore, a smooth function R→R with infinite minima and no maxima cannot exist.',
          points: 10
        }
      ]
    }
  },
  // Section 5: Lecture 5: Return Prediction
  {
    id: '6.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 5-1: Return Prediction',
    description: 'Introduction to return prediction in quantitative finance',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In quantitative finance, one of the central challenges is predicting the future returns of financial instruments and constructing trading strategies based on those predictions. Let us take a closer look at strategies that attempt to predict the future return of a financial instrument and take a directional position based on the prediction [1].</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/return1.png" 
            alt="Return prediction strategy diagram" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">In this case, the task of developing a strategy is divided into two parts: building a regression model for future returns and devising an algorithm for forming the target position based on the obtained forecasts.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">To form the target position, we will use the following basic model. The predictions of the regression model are used as the signal for the target position, after which the target position is scaled inversely proportional to the current estimate of the asset's volatility.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Feature Generation</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">To build a regression model, we need to determine the data on which we will base our predictions. Deep learning models can work with unstructured data. However, to train these models, a large amount of data is required, preferably containing some complex structure that the model will try to recognize. Market data consists mostly of noise and is highly limited in volume, so simpler models such as linear models, decision trees, bagging, and gradient boosting are more commonly used. For these models, it is necessary to predefine the features on which the model will operate.</p>
        
        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.25em; margin-bottom: 12px; font-weight: 400; margin-top: 24px;">Selecting and Engineering Features</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">In the task of data preparation, two subtasks can be identified: finding useful data (which can be market data, fundamental data, data from analytical reports, news, etc.) and generating features. Our experience suggests that the correct selection and preparation of data can be more important than the choice of the regression model that will subsequently use this data.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">An example of feature generation was already encountered in the previous lecture. There, we built a linear regression model, inputting various weighted moving averages. It is clear that not only such averages but any functions of the input data can be used: volatility estimates, correlation coefficients, nonlinear functions, etc.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Furthermore, you should not limit yourself to market data only for the instrument you intend to trade; data from other instruments and various cross-sectional features can also be used.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">To add news processing to the model, NLP embeddings can be used [2, 3].</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">When compiling a training dataset for the model, it is always important to remember that after testing, the algorithm will need to be run in an online mode. Therefore, it is necessary to consider delays in receiving all data, as well as possible gaps and outliers in the data.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Using Linear Models for Prediction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Assume we have a dataset with already calculated features values, using which we will attempt to predict future returns of a futures contract.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">For example, we will use various weighted moving averages of returns for several instruments as features.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As a basic predictive model, we will use <a href="https://scikit-learn.org/stable/modules/linear_model.html#ridge-regression" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">Ridge regression</a> [4].</p>
        
        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.25em; margin-bottom: 12px; font-weight: 400; margin-top: 24px;">Ridge Regression: Multivariate Inputs and Model Evaluation</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Ridge regression is a regularized linear regression technique that adds an L2 penalty term to the loss function. This helps to prevent overfitting, especially when dealing with multicollinear features or when the number of features is large relative to the number of observations.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Thus, the model obtained is similar to the one in Section 4.2, but we have added data from other instruments.</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/return3.png" 
            alt="Ridge regression model performance with multivariate inputs" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In our case, adding data on another futures contract on the ES index to the NQ futures data leads to some improvement in the backtest (the Sharpe ratio on the test sample increased from 0.8 to 1.2). However, it should be understood that we have added quite a few parameters to our model, and it needs to be thoroughly tested for overfitting, for example, using the walk-forward algorithm.</p>
      </div>
    `,
    order: 16,
    duration: '45 minutes',
  },
  {
    id: '6.2',
    courseId: 'algotrading-quantum',
    title: 'Lecture 5-2: Nonlinear Models',
    description: 'Decision trees and gradient boosting for return prediction',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Nonlinear Models</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">As an alternative to linear models, we now turn to decision trees and gradient boosting techniques [4,5]. Using the same feature set as in the previous section, we will explore the <a href="https://catboost.ai/" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">CatBoost</a> gradient boosting algorithm.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Model Implementation with CatBoost and Optuna</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The model's hyperparameters will be tuned using stochastic optimisation with the <a href="https://optuna.org/" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">Optuna</a> package. Rather than minimising regression error, we'll directly maximise the Sharpe ratio of the resulting strategy as the objective function.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The key hyperparameters to be optimised include the number of trees, tree depth, and learning rate.</p>
        <div style="margin-top: 24px; margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/nonlinear1.png" 
            alt="CatBoost and Optuna hyperparameter optimization" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Evaluating Model Performance: Beyond MSE</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The mean squared error (MSE) of the regression model predictions can be used as an additional metric. For example, error graphs can be constructed for the training and test samples with optimal hyperparameters depending on the number of trees. Ideally, adding a new tree should reduce the error on both the training and test samples. However, for market data, it's common for the test error to plateau early, i.e. the improvements in predictive accuracy on the test data slows down or stops entirely. This means that further addition of trees only leads to overfitting.</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/nonlinear2.png" 
            alt="MSE error graphs for training and test samples" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Nevertheless, using overfitted models can also be beneficial for various reasons. For example, this may lead to a decrease in the turnover of the resulting strategy, which will reduce transaction costs and improve the main statistical indicators of the strategy.</p>
        <div style="margin-top: 24px; margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/nonlinear3.png" 
            alt="Benefits of using overfitted models for reducing turnover" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Summary</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">In this lecture, we explored strategies aimed at predicting future returns of financial instruments and taking directional positions based on these predictions. We divided the strategy development task into two parts: constructing a regression model for future returns and devising an algorithm for forming target positions based on the obtained forecasts.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">We discussed feature generation for regression models, emphasizing the importance of selecting and preparing data, which can sometimes be more critical than the choice of the regression model itself. Simple models like linear regression, decision trees, bagging, and gradient boosting are often preferred for market data due to its noisy nature and limited volume.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Our findings underscore the balance between model complexity, feature selection, and rigorous testing to prevent overfitting. Proper data handling, feature generation, and careful model evaluation are crucial steps in developing effective algorithmic trading strategies.</p>
      </div>
    `,
    order: 17,
    duration: '50 minutes',
  },
  {
    id: '6.3',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at5_1.ipynb)',
    description: 'Practical exercises with return prediction using linear models',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Supplementary Jupyter Notebook</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here is the link to the supplementary jupyter-notebook file:</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
          <a 
            href="/courses/at5_1.ipynb" 
            download="at5_1.ipynb"
            style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; background-color: rgba(167, 139, 250, 0.15); border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 8px; color: #A78BFA; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 500; transition: all 0.2s;"
            onmouseover="this.style.backgroundColor='rgba(167, 139, 250, 0.25)'"
            onmouseout="this.style.backgroundColor='rgba(167, 139, 250, 0.15)'"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            CLICK HERE TO ACCESS THE FILE at5_1.ipynb
          </a>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In this file, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">at5_1.ipynb: Multi-Ticker Linear Regression for Futures Return Forecasting</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This notebook develops a linear regression model using input data from multiple financial tickers. The aim is to model and potentially forecast log returns using linear techniques, including simple and Ridge regression.</p>
        
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">The notebook covers:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0; padding-left: 24px;">
          <li>Loading log return data from CSVs for 2 futures tickers (NQ and YM)</li>
          <li>Visualising both the raw log returns and their cumulative sum</li>
          <li>Training and evaluating linear regression and Ridge regression models</li>
          <li>Comparing predictive power using out-of-sample R² scores</li>
          <li>Investigating how adding features from other tickers affects model performance</li>
        </ul>
      </div>
    `,
    order: 18,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at5_1.ipynb)',
        url: '/courses/at5_1.ipynb',
        type: 'code'
      }
    ],
  },
  {
    id: '6.4',
    courseId: 'algotrading-quantum',
    title: 'Test',
    description: 'Test your knowledge of Lecture 5',
    content: '<h2>Test</h2><p>Test your understanding of return prediction.</p>',
    order: 19,
    duration: '30 minutes',
    test: {
      id: 'test-6.4',
      title: 'Test',
      description: 'Test your knowledge of Lecture 5: Return Prediction',
      passingScore: 70,
      questions: [
        {
          id: 'q1',
          type: 'single-choice',
          question: "Run the backtest code for the strategy using a linear model. Replace the value of the parameter win_type used in the calculation of moving averages with 'triang'. What Sharpe ratio is obtained on the test sample in this case?",
          options: [
            '0%',
            '0.7%',
            '1.4%',
            '2.1%'
          ],
          correctAnswer: '1.4%',
          explanation: "When using the 'triang' (triangular) window type for moving averages calculation, the strategy achieves a Sharpe ratio of approximately 1.4% on the test sample.",
          points: 10
        },
        {
          id: 'q2',
          type: 'single-choice',
          question: 'What is the main purpose of adding a regularization term to the linear regression cost function?',
          options: [
            'To make the model training process faster.',
            'To increase the flexibility of the model and allow it to fit more complex data patterns.',
            'To penalize large coefficients and prevent overfitting.',
            'To ensure the model always predicts the mean of the target variable.'
          ],
          correctAnswer: 'To penalize large coefficients and prevent overfitting.',
          explanation: 'Regularization (such as L2 penalty in Ridge regression) adds a term to the cost function that penalizes large coefficient values. This helps prevent overfitting by discouraging the model from relying too heavily on any single feature.',
          points: 10
        },
        {
          id: 'q3',
          type: 'single-choice',
          question: 'How does gradient boosting update the weights of models at each iteration?',
          options: [
            'At each iteration, the weights of the models are updated randomly.',
            'At each iteration, gradient boosting adds a new model trained on the errors of the previous models.',
            'At each iteration, gradient boosting averages the predictions of all models to produce the final prediction.',
            'At each iteration, gradient boosting removes the worst model and adds a new one in its place.'
          ],
          correctAnswer: 'At each iteration, gradient boosting adds a new model trained on the errors of the previous models.',
          explanation: 'Gradient boosting is an ensemble technique where each new model is trained to correct the errors (residuals) made by the previous models. The final prediction is a weighted sum of all models.',
          points: 10
        }
      ]
    }
  },
  // Section 6: Lecture 6: Cross-sectional momentum
  {
    id: '7.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 6: Cross-sectional momentum',
    description: 'Introduction to cross-sectional momentum strategies for portfolio trading',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">From Time Series to Cross-Sectional Momentum</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">In the first lecture, we constructed an example of the so-called time series momentum strategy [1]. Where we define a trend indicator for a single financial instrument, and take a long or short position based on the value of this indicator.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The fundamental difference of cross-sectional momentum [2] is that the strategy uses entire set of financial instruments. The algorithm assigns indicative values predicting the future trend for each of these assets. And based on these values, the algorithm calculate the target positions for the entire portfolio of instruments.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Defining the Asset Universe</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will consider a strategy that trades a portfolio of ETFs for various economic sectors of the S&P 500 index. Here is our portfolio's universe of assets:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0 0 16px 0; padding-left: 24px;">
          <li><strong style="color: #FFF;">XLC</strong> - Communication Services Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLY</strong> - Consumer Discretionary Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLP</strong> - Consumer Staples Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLE</strong> - Energy Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLF</strong> - Financial Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLV</strong> - Health Care Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLI</strong> - Industrial Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLB</strong> - Materials Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLRE</strong> - Real Estate Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLK</strong> - Technology Select Sector SPDR</li>
          <li><strong style="color: #FFF;">XLU</strong> - Utilities Select Sector SPDR</li>
        </ul>
        
        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.25em; margin-bottom: 12px; font-weight: 400; margin-top: 24px;">Building the Momentum Indicator</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">For each of these instruments, we calculate a momentum indicator that shows the strength of the current upward trend in the given instrument. In our case, we simply took the weighted moving average of the log returns. We choose the <a href="https://en.wikipedia.org/wiki/Hann_function" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">Hann window</a> for weights in the moving average. Python package SciPy contains a whole set of different window functions for implementing various linear filters.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This is how the dependence of weights on lag looks like for the Hann window:</p>
        <div style="margin-top: 24px; margin-bottom: 16px; display: flex; justify-content: center;">
          <img 
            src="/courses/momentum1.png" 
            alt="Hann window weights dependence on lag" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The resulting indicator is quite smooth because the weighting function smoothly drops to zero at the ends of the sliding time window.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Ranking and Portfolio Construction</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">As a next step in our algorithm, we rank all instruments by this indicator in descending order.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The target portfolio will be a volatility-weighted portfolio (see lecture 9) that includes only the top positions from the ordered list of instruments.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In the code attached to the lecture, we optimize some hyperparameters on the in-sample period and examine the portfolio statistics on the out-of-sample period.</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/momentum2.png" 
            alt="Portfolio optimization results" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/momentum3.png" 
            alt="Out-of-sample portfolio statistics" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">We recommend using the walk-forward approach in production instead of just train/test split. It is also better to start with large initial sets of instruments and more complex ranking models that use various different indicators, including both technical and fundamental.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">When considering portfolio strategies, it is essential to account for survivor bias and include all instruments that were part of the selection process at the moments of calculating the target positions of the strategy.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Alpha and Beta of Portfolio</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In the realm of portfolio investment strategies, the alpha and beta coefficients are fundamental concepts that help investors assess the performance and risk of their investments relative to the market. Both of these metrics originate from the Capital Asset Pricing Model (CAPM) and provide critical insights into the behavior of a portfolio.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The coefficients α and β are optimal weights (in the sense of the mean squared error) in the following linear regression model:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            r<sub>t</sub> = α + βb<sub>t</sub> + ε<sub>t</sub>&nbsp;&nbsp;&nbsp;&nbsp;t ∈ 1...T
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here, r<sub>t</sub> is the series of adjusted returns of the strategy, b<sub>t</sub> is the series of adjusted returns of the chosen benchmark. By adjusted returns, we mean the return net of the risk-free rate. ε<sub>t</sub> are the errors of the regression model.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;"><strong style="color: #FFF;">Alpha (α)</strong> measures an investment's performance relative to a market index or benchmark. A positive alpha indicates that the portfolio has outperformed the market, while a negative alpha suggests underperformance. For instance, if a mutual fund has an alpha of 2%, it means that the fund has outperformed its benchmark index by 2% on a risk-adjusted basis.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;"><strong style="color: #FFF;">Beta (β)</strong> quantifies the volatility or systematic risk of a portfolio in comparison to the market as a whole. A beta of 1 implies that the portfolio's price will move with the market. A beta greater than 1 indicates greater volatility than the market, meaning the portfolio is more sensitive to market movements. Conversely, a beta less than 1 suggests that the portfolio is less volatile than the market.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Investors use alpha to gauge how well a portfolio manager is performing. A high alpha value is desirable as it indicates skill in stock selection and market timing. Beta, on the other hand, is used to understand the portfolio's risk profile relative to market movements. A high-beta portfolio may offer higher returns in bullish markets but comes with higher risk during bearish phases. Therefore, risk-averse investors might prefer low-beta portfolios to minimize volatility.</p>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Alpha and beta coefficients are pivotal in constructing and evaluating portfolio investment strategies. Alpha provides a snapshot of a portfolio's risk-adjusted performance, while beta gives insight into its relative volatility. Together, they empower investors to make informed decisions aligned with their risk tolerance and investment goals.</p>
        
        <div style="margin-top: 24px; margin-bottom: 16px; display: flex; justify-content: center;">
          <img 
            src="/courses/momentum4.png" 
            alt="Market-neutral portfolio backtest" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The figure above shows the backtest for the market-neutral version (with β = 0) of the strategy described in the previous section. Here, along with the asset portfolio itself, a short position in the benchmark is also maintained. The size of the short position corresponds to the size of the long, multiplied by the coefficient β. In practice, the short position in the index is easiest to implement by selling a future on this index.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">A market-neutral portfolio is an investment strategy that seeks to eliminate or minimize exposure to market risk by taking both long and short positions in various securities. The goal of a market-neutral strategy is to generate returns that are independent of the overall direction of the market, focusing instead on the relative performance of the chosen securities.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Summary</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The lecture introduces cross-sectional momentum strategies, highlighting their distinction from time series momentum strategies. While time series momentum focuses on individual financial instruments, cross-sectional momentum evaluates multiple instruments simultaneously to predict future trends and determine target positions for a diversified portfolio. An example using ETFs from various sectors of the S&P 500 index is provided, where a momentum indicator (exponentially weighted moving average of log returns normalized by volatility) ranks the ETFs. The top-ranked instruments form a volatility-weighted target portfolio.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The lecture also discusses optimizing hyperparameters using in-sample data and evaluating performance with out-of-sample data, recommending the walk-forward approach and the inclusion of diverse and complex ranking models. It emphasizes accounting for survivor bias in portfolio strategies.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Additionally, the concepts of alpha and beta from the Capital Asset Pricing Model (CAPM) are explained, with alpha measuring risk-adjusted performance and beta quantifying volatility relative to the market.</p>
      </div>
    `,
    order: 20,
    duration: '50 minutes',
  },
  {
    id: '7.2',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at6.ipynb)',
    description: 'Practical exercises with cross-sectional momentum strategies',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Supplementary Jupyter Notebook</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here is the link to the supplementary jupyter-notebook file:</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
          <a 
            href="/courses/at6.ipynb" 
            download="at6.ipynb"
            style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; background-color: rgba(167, 139, 250, 0.15); border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 8px; color: #A78BFA; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 500; transition: all 0.2s;"
            onmouseover="this.style.backgroundColor='rgba(167, 139, 250, 0.25)'"
            onmouseout="this.style.backgroundColor='rgba(167, 139, 250, 0.15)'"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            CLICK HERE TO ACCESS THE FILE at6.ipynb
          </a>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In this file, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">at6.ipynb: Cross-Sectional Trend-Following Strategy</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This notebook implements a cross-sectional momentum strategy using Select Sector SPDR ETFs from the S&P 500 index.</p>
        
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">The notebook covers:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0; padding-left: 24px;">
          <li>Loading ETF data from Yahoo Finance for the sector universe (XLC, XLY, XLP, XLE, XLF, XLV, XLI, XLB, XLRE, XLK, XLU)</li>
          <li>Building momentum indicators using weighted moving averages with Hann window</li>
          <li>Ranking instruments and constructing volatility-weighted portfolios</li>
          <li>Optimizing hyperparameters on in-sample data</li>
          <li>Evaluating portfolio performance on out-of-sample data</li>
          <li>Calculating alpha and beta coefficients using linear regression</li>
          <li>Implementing market-neutral portfolio strategies</li>
        </ul>
      </div>
    `,
    order: 21,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at6.ipynb)',
        url: '/courses/at6.ipynb',
        type: 'code'
      }
    ],
  },
  // Section 7: Lecture 7: Statistical Arbitrage
  {
    id: '8.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 7: Statistical Arbitrage',
    description: 'Mean reversion strategies, pair trading, and stationarity testing',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">What Is Statistical Arbitrage?</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Statistical arbitrage is a widely used term, but its meaning can vary depending on context.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In its broadest sense, statistical arbitrage refers to strategies that exploit quasi-stationary characteristics of time series related to market data. Under this view, nearly all algorithmic strategies that optimise parameters using historical data could be considered forms of statistical arbitrage.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">However, in this lecture, we will adopt a narrower definition.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;"><strong style="color: #FFF;">Here, statistical arbitrage specifically refers to strategies that rely on mean reversion effects in quasi-stationary time series to form target positions.</strong></p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">These time series may represent:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0 0 16px 0; padding-left: 24px;">
          <li>the prices of financial instruments, or</li>
          <li>their linear combinations (i.e. portfolios).</li>
        </ul>
        
        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.25em; margin-bottom: 12px; font-weight: 400; margin-top: 24px;">Quasi-Stationarity and Time Series Behaviour</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">A quasi-stationary time series is one that can be considered stationary over certain time intervals with a sufficiently high level of significance. An example would be a time series of realizations of independent random variables whose distribution changes slowly and continuously over time.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Classic examples of statistical arbitrage strategies include <strong style="color: #FFF;">pair trading</strong>, <strong style="color: #FFF;">basket trading</strong>, and <strong style="color: #FFF;">cross-section mean-reversion strategies</strong> [1, 2, 3].</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Market Neutrality</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Typically, statistical arbitrage implies <strong style="color: #FFF;">market neutrality</strong>, meaning a near-zero correlation between the returns of the strategy and the benchmark (usually a market index like the S&P 500).</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">It should be noted that testing statistical arbitrage strategies always requires careful consideration of transaction costs. The vast majority of such strategies fail when adequate transaction costs are added to each trade.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Pair Trading: A Core Strategy</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Price time series of financial instruments are overwhelmingly non-stationary. The main idea of pair trading is that the value of certain portfolios consisting of two financial assets, where one is held long and the other short, can be stationary or quasi-stationary [1].</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 24px;">The value of such a stationary portfolio is subject to <strong style="color: #FFF;">mean reversion</strong>: after significant deviations, the value always returns to its expected mean.</p>
        
        <h3 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.25em; margin-bottom: 12px; font-weight: 400;">Testing for Stationarity: The Dickey-Fuller Test</h3>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">One widely used method to test whether a particular time series can be considered stationary is the <a href="https://en.wikipedia.org/wiki/Augmented_Dickey%E2%80%93Fuller_test" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">augmented Dickey-Fuller test</a>. This test actually checks for the presence of a unit root, rather than stationarity per se [3].</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In this test, the coefficients in the following model are estimated using the least squares method for the time series y<sub>t</sub>:</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 12px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.1em; text-align: center; color: #FFF; margin: 0;">
            Δy<sub>t</sub> = α + βt + γy<sub>t-1</sub> + δ<sub>1</sub>Δy<sub>t-1</sub> + ... + δ<sub>p-1</sub>Δy<sub>t-p+1</sub> + ε<sub>t</sub>
          </p>
        </div>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 12px 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1em; text-align: center; color: #FFF; margin: 0;">
            where Δy<sub>t</sub> = y<sub>t</sub> − y<sub>t-1</sub>
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The null hypothesis that γ = 0 is then tested against the alternative hypothesis γ < 0. If the test statistic</p>
        <div style="background-color: rgba(255, 255, 255, 0.05); padding: 16px 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1); margin-bottom: 16px;">
          <p style="font-family: 'Courier New', monospace; font-size: 1.2em; text-align: center; color: #FFF; margin: 0;">
            γ̂ / SE(γ̂)
          </p>
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">is less than the corresponding critical value, the null hypothesis is rejected, and a unit root is absent.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The coefficients α and β account for constant and linear trends, respectively, and can be excluded from the model depending on the task.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">There are other statistical tests for checking the unit root hypothesis in autoregressive models and for testing the stationarity of a time series [3]. As always, these tests can only be performed on historical data, and a (quasi-)stationary time series may stop being so at some point.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Below are the results of the Dickey-Fuller test for a linear combination of daily log price series of Visa and Mastercard stocks with coefficients 1 and (-0.9):</p>
        
        <div style="background-color: rgba(255, 255, 255, 0.03); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);">
          <p style="color: #FFF; font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 16px;">Results of Dickey-Fuller Test:</p>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-family: 'Inter', sans-serif;">
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Test Statistic</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-2.919672</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">p-value</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">0.043108</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">#Lags Used</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">3</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Number of Observations Used</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">3664</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Critical Value (1%)</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-3.432136</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Critical Value (5%)</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-2.862329</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Critical Value (10%)</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-2.567190</p>
          </div>
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Cointegration and the Engle-Granger Test</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">If any linear combination of two time series is stationary, then such series are called <strong style="color: #FFF;">cointegrated</strong>. The <a href="https://en.wikipedia.org/wiki/Engle%E2%80%93Granger_two-step_method" target="_blank" rel="noopener noreferrer" style="color: #A78BFA; text-decoration: underline;">Engle-Granger test</a> exists to test the cointegration hypothesis. It involves constructing a linear regression of one instrument's prices on the other's using the least squares method (for a portfolio of two assets), and then testing the resulting residual time series for a unit root.</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/arbitrage1.png" 
            alt="Engle-Granger cointegration test visualization" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Below are the results of the cointegration test for the daily log price series of Visa and Mastercard stocks:</p>
        
        <div style="background-color: rgba(255, 255, 255, 0.03); padding: 20px; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);">
          <p style="color: #FFF; font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 16px;">Results of Cointegration Test:</p>
          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 8px; font-family: 'Inter', sans-serif;">
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Test Statistic</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-2.935890</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">p-value</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">0.126242</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Critical Value (1%)</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-3.899429</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Critical Value (5%)</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-3.337797</p>
            <p style="color: rgba(255, 255, 255, 0.72); margin: 0;">Critical Value (10%)</p>
            <p style="color: #FFF; margin: 0; font-weight: 500;">-3.045607</p>
          </div>
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Designing a Mean-Reversion Strategy</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Once a stationary linear combination of two assets is found, the simplest strategy involves taking a position (simultaneously buying one asset and selling the other) when the portfolio's price deviates from the mean by two standard deviations and closing this position when it returns within one standard deviation. Of course, the thresholds for opening and closing positions can vary. Mean and standard deviations are usually estimated over a fixed-length rolling window.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Instead of setting fixed thresholds, one can proportionally increase the position as the portfolio's value deviates from the equilibrium value, and decrease it as it returns to the mean.</p>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/arbitrage2.png" 
            alt="Mean-reversion strategy visualization" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <div style="margin-top: 24px; margin-bottom: 24px; display: flex; justify-content: center;">
          <img 
            src="/courses/arbitrage3.png" 
            alt="Mean-reversion strategy thresholds" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">An example backtest for the Visa and Mastercard stock pair is shown in the figure below:</p>
        <div style="margin-top: 24px; margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/arbitrage4.png" 
            alt="Backtest for Visa and Mastercard pair trading" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Beyond Pairs: Mean Reversion in Broader Strategies</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As another example of a mean-reversion strategy, we present a backtest of the strategy from the first lecture with the only change being that the target position function is multiplied by negative one. This means all positions are taken in the opposite direction. For instruments that have shown an upward or downward trend over a certain period, we thus anticipate a trend reversal.</p>
        <div style="margin-top: 24px; margin-bottom: 0; display: flex; justify-content: center;">
          <img 
            src="/courses/arbitrage5.png" 
            alt="Mean reversion strategy with reversed positions" 
            style="width: 60%; max-width: 60%; height: auto; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);"
          />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Summary</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">The lecture delves into statistical arbitrage, particularly focusing on strategies that leverage the mean-reversion effect in quasi-stationary time series. These series can be prices of financial instruments or their linear combinations.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 12px;">Methods for testing stationarity, such as the augmented Dickey-Fuller test and the Engle-Granger cointegration test, are discussed. The lecture also describes a basic strategy of opening and closing positions based on deviations from the mean, as well as a proportional strategy adjusted by the degree of deviation.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The importance of accounting for transaction costs in testing statistical arbitrage strategies is underscored, noting that most strategies fail when realistic costs are included.</p>
      </div>
    `,
    order: 22,
    duration: '50 minutes',
  },
  {
    id: '8.2',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at7.ipynb)',
    description: 'Practical exercises with statistical arbitrage and pair trading',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Supplementary Jupyter Notebook</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here is the link to the supplementary jupyter-notebook file:</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
          <a 
            href="/courses/at7.ipynb" 
            download="at7.ipynb"
            style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; background-color: rgba(167, 139, 250, 0.15); border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 8px; color: #A78BFA; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 500; transition: all 0.2s;"
            onmouseover="this.style.backgroundColor='rgba(167, 139, 250, 0.25)'"
            onmouseout="this.style.backgroundColor='rgba(167, 139, 250, 0.15)'"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            CLICK HERE TO ACCESS THE FILE at7.ipynb
          </a>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In this file, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">at7.ipynb: Statistical Arbitrage - Pair Trading using Mean Reversion</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This notebook presents a simple statistical arbitrage (stat-arb) example using Python, implementing a pair trading strategy based on mean reversion principles.</p>
        
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">The notebook covers:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0; padding-left: 24px;">
          <li>Retrieving stock data from Yahoo Finance (Visa and Mastercard)</li>
          <li>Setting up functions for calculating standard performance statistics on an equity curve</li>
          <li>Implementing the Dickey-Fuller test for stationarity</li>
          <li>Testing cointegration using the Engle-Granger method</li>
          <li>Constructing and backtesting a pair trading strategy</li>
          <li>Optimizing strategy parameters using Optuna</li>
          <li>Analyzing mean reversion in portfolio spreads</li>
        </ul>
      </div>
    `,
    order: 23,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at7.ipynb)',
        url: '/courses/at7.ipynb',
        type: 'code'
      }
    ],
  },
  // Section 8: Lecture 8: Model Complexity and Overfitting
  {
    id: '9.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 8: Model Complexity and Overfitting',
    description: 'Understanding model complexity, bias-variance trade-off, and sensitivity analysis for robust algorithmic trading strategies',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Understanding Model Complexity in Linear Regression</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Consider the linear regression strategy from previous lectures.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let x<sub>i</sub>(t) be the values of certain features at time t, and let y(t) denote the (logarithmic) return on the next bar.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity1.png" alt="Linear Regression with Regularization" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The second term in the equation above is the regularization term.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Adding regularization to the loss function reduces the magnitude of the optimal weights in the model.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The regression model's squared error can be decomposed into two components: bias and variance [1]:</p>
        
        <div style="background-color: rgba(0, 0, 0, 0.3); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin-bottom: 16px;">𝔼(ŷ − y)² = Var + (Bias)²</p>
          <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; margin-bottom: 8px;">where:</p>
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.2em; margin-bottom: 8px;">Var = 𝔼(ŷ − 𝔼ŷ)²</p>
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.2em;">Bias = 𝔼(𝔼ŷ − y)</p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">As the regularization parameter α increases, the model's variance decreases, while its bias increases.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In the extreme case, when the regularization parameter tends to infinity, the optimal weights tend to zero. In this scenario, the model always makes a naïve prediction of zero return for the next step. In other words, the model predicts the next step's price to be equal to the previous step's price.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Conversely, as the regularization parameter tends to zero, we obtain an ordinary linear regression. Since we use highly correlated features, our model can produce weights with very large magnitudes. Small changes in the input data can lead to very large changes in the optimal weights of the model. This effect illustrates the high variance of a standard linear regression model with highly correlated features.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">The Bias-Variance Trade-Off</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Generally, the more complex the model, the lower its bias after training, but the higher its variance. Since the total error comprises these two components, the task becomes selecting an optimally complex model.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In our case of linear regression with regularization, the model complexity is governed by the hyperparameter α. Optimal hyperparameters can be selected using cross-validation methods described in Lecture 4.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity2.png" alt="R² vs Regularization Parameter" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
          <p style="color: rgba(255, 255, 255, 0.5); font-family: 'Inter', sans-serif; font-size: 0.9em; margin-top: 8px;">Figure 2: R² coefficient on training and validation datasets as a function of α</p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure 2 shows the plots of the R² coefficient of determination on the training and validation datasets as a function of α. It is evident that decreasing the regularization parameter always reduces the error on the training set (and increases R²), but on the validation set, the minimum error is achieved at a certain non-zero value of α.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">A similar effect can be observed for the strategy from previous lecture, which uses gradient boosting [1, 2]. Naturally, the more trees added to the model, the lower the error on the training set. However, on the validation set, there is an optimal number of trees, beyond which overfitting begins, and the error increases.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity3.png" alt="Gradient Boosting Overfitting" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In the case of market data, the set of optimal hyperparameter values usually varies significantly depending on the way the data is split into training and validation sets. Therefore, to accurately determine the values of hyperparameters, K-fold cross-validation and subsequent ensembling of good models should be used.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Sensitivity of Strategies to Changes in Input Data</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">There are many approaches to testing the sensitivity and robustness of strategy statistics to changes in input data: adding noise with certain characteristics to the data, using various resampling algorithms to generate alternative time series, and others.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will consider a simple verification algorithm as follows. We will compile several versions of five-minute bars, with each version differing by a fixed shift in the start time of each bar. If shifts are taken in multiples of 1 minute, we get five versions of five-minute bars, which will differ slightly from each other. Smaller shifts can be used, but the smaller the shift, the less the time series will differ from each other.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will backtest the strategy on all versions and compare the results.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity4.png" alt="Shifted Bars Analysis" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figures 5 and 6 show the original Sharpe ratios, as well as the mean and standard deviation for the shifted bars, for a range of instruments. For a given strategy, the smaller the mean deviates from the original value and the smaller the standard deviation, the better.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity5.png" alt="Sharpe Ratio Analysis - Original vs Shifted" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity6.png" alt="Sharpe Ratio Statistics" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Sensitivity of Strategies to Parameter Changes</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Investigating the sensitivity of a strategy to parameter variations can also be done in different ways. Small relative perturbations can be added to all parameters at once or to only one, while the others remain at their optimal values. You need to decide whether to change discrete and binary parameters, as their changes may fundamentally alter the strategy's logic, making the stability of statistical metrics irrelevant (an example is the reverse parameter in our indicator strategy).</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Naturally, we want the characteristics of a good strategy to not change significantly with relatively small parameter changes. After all, we never know the exact optimal parameter values for our models but only estimate them from the training data, and these estimates always have errors. If the backtest characteristics of a strategy change dramatically with minor parameter perturbations, such a strategy is probably not worth deploying in real trading, as its backtest likely provides little insight into possible future performance.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure 7 shows histograms for the Sharpe ratios obtained by varying the parameters period and scale within ±5% of the optimal value.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity7.png" alt="Parameter Sensitivity - Period" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/complexity8.png" alt="Parameter Sensitivity - Scale" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>
      
      <div style="background-color: rgba(167, 139, 250, 0.1); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(167, 139, 250, 0.3);">
        <h2 style="color: #A78BFA; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Summary</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This lecture explores the issues of overfitting and uncertainty analysis in the context of algorithmic trading strategies. We begin by examining the linear regression strategy, focusing on model complexity and the impact of regularization. Regularization helps control the model's complexity by reducing the magnitude of the weights, thereby improving its generalizability. We demonstrate that as the regularization parameter increases, the model's variance decreases while its bias increases. The optimal value of the regularization parameter can be determined using cross-validation techniques.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We further analyze the sensitivity of strategies to changes in input data by introducing slight shifts in the start time of bars and observing the resulting differences in backtest performance. This helps evaluate the robustness of a strategy to variations in market data.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The sensitivity of strategies to parameter changes is also discussed. We emphasize the importance of ensuring that the performance of a good strategy does not fluctuate significantly with small parameter changes. This is crucial because the estimated optimal parameters derived from training data always contain some degree of error. Strategies that exhibit dramatic performance changes with minor parameter perturbations should be treated with caution, as their backtest results may not be reliable indicators of future performance.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Overall, our analysis underscores the need for careful model complexity management, robust sensitivity testing, and proper validation techniques to develop reliable and effective algorithmic trading strategies.</p>
      </div>
    `,
    order: 24,
    duration: '45 minutes',
  },
  {
    id: '9.2',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at8.ipynb)',
    description: 'Practical exercises with model complexity',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Supplementary Jupyter Notebook</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here is the link to the supplementary jupyter-notebook file:</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
          <a 
            href="/courses/at8.ipynb" 
            download="at8.ipynb"
            style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; background-color: rgba(167, 139, 250, 0.15); border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 8px; color: #A78BFA; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 500; transition: all 0.2s;"
            onmouseover="this.style.backgroundColor='rgba(167, 139, 250, 0.25)'"
            onmouseout="this.style.backgroundColor='rgba(167, 139, 250, 0.15)'"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            CLICK HERE TO ACCESS THE FILE at8.ipynb
          </a>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In these files, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">at8.ipynb: Futures Trading Strategy Optimisation and Robustness Testing</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This notebook presents a comprehensive example of futures trading strategy optimisation and robustness testing using Python with Optuna for hyperparameter optimization.</p>
        
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">The notebook covers:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0; padding-left: 24px;">
          <li>Strategy logic using EMA of log returns with volatility-adjusted position sizing</li>
          <li>Parameter optimization with Optuna (period, scale, volatility periods, position limits)</li>
          <li>Initial validation with train/test data splitting</li>
          <li>Test run and visual confirmation of optimization results</li>
          <li>Robustness checks by perturbing parameters by ±5%</li>
          <li>Cross-market testing across multiple tickers (BTC, ES, ETH, EU, GC, JY, NQ, YM)</li>
          <li>Sensitivity analysis using 5-minute offset data to detect timing-sensitive strategies</li>
        </ul>
      </div>
    `,
    order: 25,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at8.ipynb)',
        url: '/courses/at8.ipynb',
        type: 'code'
      }
    ],
  },
  // Section 9: Lecture 9: Strategy Aggregation
  {
    id: '10.1',
    courseId: 'algotrading-quantum',
    title: 'Lecture 9: Strategy Aggregation',
    description: 'Introduction to strategy aggregation',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Introduction to Strategy Aggregation</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let's consider portfolios of strategies across various futures contracts.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Assume each strategy implements the algorithm described in Section 1. For each instrument, we will select its optimal parameters, and these instruments can also be synthetic, e.g., linear combinations (spreads) of different futures contracts.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let's examine the statistics of the strategies on the training and test datasets.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/aggregation1.png" alt="Strategy Statistics on Training and Test Datasets" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will consider portfolios of the available strategies with fixed weights. In practice, the weights of different strategies in the portfolio change dynamically based on the accumulated performance data and the overall correlation structure. However, this dynamic adjustment is less critical at this stage.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let's enumerate the strategies in the portfolio. Denote the strategy with index n in our portfolio as S<sub>n</sub>, and its weight in the portfolio as w<sub>n</sub>. By portfolio weight, we mean the share of capital that this strategy can allocate to a position. Let the portfolio strategy be denoted as S, and we can write:</p>
        
        <div style="background-color: rgba(0, 0, 0, 0.3); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin: 0;">S = Σ<sub>n</sub> w<sub>n</sub>S<sub>n</sub></p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">indicating that the portfolio is a linear combination of available strategies with chosen weights.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Strategy Weighting and Capital Allocation</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will assume all weights are non-negative numbers, although this is not necessary. Sometimes, even a strategy with a positive expected return can be included in the portfolio with a negative weight to hedge other portfolio strategies, i.e., open all trades in the opposite direction. The logic here is similar to the statistical arbitrage models.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will consider the sum of all portfolio weights to be equal to one. Naturally, for futures strategies, leverage can be used to take positions larger in nominal value than the size of the trading account. However, we assume that the optimization of leverage size for the overall portfolio strategy is conducted separately according to the investor's risk appetite.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We will consider several types of portfolios:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0 0 16px 0; padding-left: 24px;">
          <li>volatility-weighted portfolio,</li>
          <li>minimum variance portfolio,</li>
          <li>optimal Sharpe ratio portfolio.</li>
        </ul>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/aggregation2.png" alt="Portfolio Types Comparison" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
          <p style="color: rgba(255, 255, 255, 0.5); font-family: 'Inter', sans-serif; font-size: 0.9em; margin-top: 8px;">Figure 3: Portfolio types and efficient frontier</p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Figure 3 shows the above-mentioned portfolios, as well as a cloud of portfolios with random weights. The x-axis represents the volatility of the corresponding portfolio, while the y-axis represents the return.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">By volatility and returns, we mean annualized estimates of these statistics based on historical data.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The blue curve depicted in Figure 3 is called the efficient frontier. Its points correspond to portfolios that can be constructed from available strategies, with the maximum return for a given level of volatility.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Volatility-Weighted Portfolio</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let σ<sub>n</sub> denote the volatilities of the strategies. In a volatility-weighted portfolio, we have:</p>
        
        <div style="background-color: rgba(0, 0, 0, 0.3); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin: 0;">w<sub>n</sub> = (1/σ<sub>n</sub>) / Σ<sub>n</sub>(1/σ<sub>n</sub>)</p>
        </div>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/aggregation3.png" alt="Volatility-Weighted Portfolio" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">The volatility-weighted portfolio does not use any statistical estimates to determine weights besides volatility estimates and can be considered a baseline against which all other possible portfolios are evaluated. Often, due to the complexity of estimating future returns of strategies and their mutual correlations, the volatility-weighted portfolio is far from being the worst choice.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Minimum Variance Portfolio</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Let Σ be the covariance matrix of the considered strategies. Σ is a non-negative definite matrix of size n × n.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The weights of the minimum variance portfolio are determined by the formula:</p>
        
        <div style="background-color: rgba(0, 0, 0, 0.3); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin: 0;"><b>w</b> = Σ<sup>−1</sup><b>1</b> / <b>1</b><sup>T</sup>Σ<sup>−1</sup><b>1</b></p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">where <b>1</b> is a vector of all ones.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/aggregation4.png" alt="Minimum Variance Portfolio" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">To construct the minimum variance portfolio, only the covariance matrix estimate is needed. For algorithmic strategies, the covariance matrix is generally quite stable over time, and its statistical estimates tend to be more significant than estimates of future strategy returns.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Optimal Sharpe Ratio Portfolio</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">The weights of the optimal Sharpe ratio portfolio are determined by the formula:</p>
        
        <div style="background-color: rgba(0, 0, 0, 0.3); padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center;">
          <p style="color: #FFF; font-family: 'Times New Roman', serif; font-size: 1.3em; margin: 0;"><b>w</b> = Σ<sup>−1</sup><b>μ</b> / <b>1</b><sup>T</sup>Σ<sup>−1</sup><b>μ</b></p>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">where <b>μ</b> is the vector of strategy returns.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Calculating the weights for such a portfolio requires estimates of both the covariance matrix and strategy returns. The usefulness of such estimates for non-stationary time series is always in question and requires separate investigations.</p>
        
        <div style="margin: 24px 0; text-align: center;">
          <img src="/courses/aggregation5.png" alt="Optimal Sharpe Ratio Portfolio" style="max-width: 100%; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.1);" />
        </div>
      </div>
      
      <div style="background-color: rgba(167, 139, 250, 0.1); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(167, 139, 250, 0.3);">
        <h2 style="color: #A78BFA; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Summary</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">In this lecture, we explored the aggregation of strategies into portfolios. Each strategy implements the algorithm discussed in Lecture 1, with optimal parameters selected for each instrument, including synthetic ones like linear combinations of different futures.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">We examined the statistics of these strategies on training and test datasets, and analyzed the performance of portfolios with fixed weights. While dynamic weight adjustments based on performance data and correlation structures are critical in practice, our analysis focused on static weights to simplify the discussion. We introduced three types of portfolios:</p>
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 8px;">Volatility-Weighted Portfolio:</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This portfolio assigns weights inversely proportional to the volatility of each strategy. It serves as a baseline, as it does not rely on future return estimates or correlations.</p>
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 8px;">Minimum Variance Portfolio:</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This portfolio uses the covariance matrix of the strategies to minimize portfolio variance. It highlights the stability of covariance estimates over time for algorithmic strategies.</p>
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 8px;">Optimal Sharpe Ratio Portfolio:</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This portfolio maximizes the Sharpe ratio by considering both the covariance matrix and the expected returns of the strategies. However, the reliability of expected return estimates for non-stationary time series remains a point of caution.</p>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">Through this exploration, we illustrated the efficient frontier concept, showing portfolios with the highest returns for given volatility levels. Our analysis underscores the importance of selecting appropriate portfolio construction methods, considering both statistical robustness and practical implementation challenges in the dynamic environment of algorithmic trading.</p>
      </div>
    `,
    order: 26,
    duration: '45 minutes',
  },
  {
    id: '10.2',
    courseId: 'algotrading-quantum',
    title: 'Jupyter Notebook (at9.ipynb)',
    description: 'Practical exercises with strategy aggregation',
    content: `
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">Supplementary Jupyter Notebook</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">Here is the link to the supplementary jupyter-notebook file:</p>
        
        <div style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
          <a 
            href="/courses/at9.ipynb" 
            download="at9.ipynb"
            style="display: inline-flex; align-items: center; gap: 8px; padding: 12px 20px; background-color: rgba(167, 139, 250, 0.15); border: 1px solid rgba(167, 139, 250, 0.3); border-radius: 8px; color: #A78BFA; text-decoration: none; font-family: 'Inter', sans-serif; font-weight: 500; transition: all 0.2s;"
            onmouseover="this.style.backgroundColor='rgba(167, 139, 250, 0.25)'"
            onmouseout="this.style.backgroundColor='rgba(167, 139, 250, 0.15)'"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            CLICK HERE TO ACCESS THE FILE at9.ipynb
          </a>
        </div>
        
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin: 0;">In these files, you will find codes implementing the main ideas described in the lectures, as well as additional tasks and topics for research.</p>
      </div>
      
      <div style="background-color: rgba(255, 255, 255, 0.05); padding: 24px; border-radius: 12px; margin-bottom: 24px; border: 1px solid rgba(255, 255, 255, 0.1);">
        <h2 style="color: #FFF; font-family: 'Inter Tight', sans-serif; font-size: 1.5em; margin-bottom: 16px; font-weight: 400;">at9.ipynb: Multi-Asset Strategy Aggregation</h2>
        <p style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.6; margin-bottom: 16px;">This notebook demonstrates the end-to-end process of building, evaluating, and aggregating trading strategies across multiple financial instruments. It combines systematic backtesting, parameter optimisation, and portfolio construction to develop robust and diversified strategies.</p>
        
        <p style="color: rgba(255, 255, 255, 0.9); font-family: 'Inter', sans-serif; font-weight: 500; margin-bottom: 12px;">The notebook covers:</p>
        <ul style="color: rgba(255, 255, 255, 0.72); font-family: 'Inter', sans-serif; line-height: 1.8; margin: 0; padding-left: 24px;">
          <li>Parameter Grid Search for each asset to maximize the Sharpe ratio in-sample</li>
          <li>Out-of-Sample Testing to evaluate strategy generalisability and robustness</li>
          <li>Portfolio Construction using Efficient Frontier (PyPortfolioOpt library)</li>
          <li>Maximum Sharpe ratio portfolio optimization</li>
          <li>Minimum volatility portfolio optimization</li>
          <li>Equal risk (inverse volatility) weighted portfolio</li>
          <li>Random Portfolio Simulation using Dirichlet distribution (10,000 portfolios)</li>
          <li>Visualization of risk-return landscape and efficient frontier</li>
          <li>Performance comparison across multiple tickers (BTC, ES, ETH, EU, GC, JY, NQ, YM)</li>
        </ul>
      </div>
    `,
    order: 27,
    duration: '60 minutes',
    resources: [
      {
        title: 'Jupyter Notebook (at9.ipynb)',
        url: '/courses/at9.ipynb',
        type: 'code'
      }
    ],
  },
  {
    id: '10.3',
    courseId: 'algotrading-quantum',
    title: 'Test',
    description: 'Test your knowledge of Lecture 9',
    content: '<h2>Test</h2><p>Test your understanding of strategy aggregation.</p>',
    order: 28,
    duration: '30 minutes',
    test: {
      id: 'test-10.3',
      title: 'Test: Strategy Aggregation',
      description: 'Test your knowledge of Lecture 9',
      passingScore: 70,
      questions: [
        {
          id: 'q1',
          type: 'single-choice',
          question: 'Let there are two different algorithmic strategies with estimated annualized daily volatilities of 10% and 15% and expected annualized returns of 10% and 20%, respectively. Let the correlation of daily returns between the strategies be 0.1. What characteristics would an equally weighted volatility portfolio have?',
          options: [
            'Annual volatility = 10% and expected annualized return = 14%',
            'Annual volatility = 9% and expected annualized return = 14%',
            'Annual volatility = 5% and expected annualized return = 15%',
            'Annual volatility = 20% and expected annualized return = 30%'
          ],
          correctAnswer: 'Annual volatility = 9% and expected annualized return = 14%',
          explanation: 'For a volatility-weighted portfolio, weights are inversely proportional to volatility: w₁ = (1/σ₁)/(1/σ₁ + 1/σ₂) ≈ 0.6 and w₂ ≈ 0.4. Expected return = 0.6×10% + 0.4×20% = 14%. Portfolio variance = w₁²σ₁² + w₂²σ₂² + 2w₁w₂ρσ₁σ₂ ≈ 0.0079, giving volatility ≈ 9%.',
          points: 10
        },
        {
          id: 'q2',
          type: 'single-choice',
          question: 'Let there are two different algorithmic strategies with estimated annualized daily volatilities of 10% and 15% and expected annualized returns of 10% and 20%, respectively. Let the correlation of daily returns between the strategies be 0.1. What characteristics would a maximum Sharpe ratio portfolio have?',
          options: [
            'Annual volatility = 10% and expected annualized return = 15%',
            'Annual volatility = 9% and expected annualized return = 15%',
            'Annual volatility = 12% and expected annualized return = 15%',
            'Annual volatility = 5% and expected annualized return = 18%'
          ],
          correctAnswer: 'Annual volatility = 9% and expected annualized return = 15%',
          explanation: 'The maximum Sharpe ratio portfolio weights are calculated using w = Σ⁻¹μ / 1ᵀΣ⁻¹μ. With these parameters, the optimal weights are approximately w₁ ≈ 0.51 and w₂ ≈ 0.49. Expected return = 0.51×10% + 0.49×20% ≈ 15%. Portfolio volatility ≈ 9%.',
          points: 10
        }
      ]
    }
  },
]

export function getLessonsByCourseId(courseId: string): Lesson[] {
  return lessons
    .filter((lesson) => lesson.courseId === courseId)
    .sort((a, b) => a.order - b.order)
}

export function getLessonById(lessonId: string): Lesson | undefined {
  return lessons.find((lesson) => lesson.id === lessonId)
}

export function getNextLesson(courseId: string, currentLessonId: string): Lesson | undefined {
  const courseLessons = getLessonsByCourseId(courseId)
  const currentIndex = courseLessons.findIndex((l) => l.id === currentLessonId)
  if (currentIndex >= 0 && currentIndex < courseLessons.length - 1) {
    return courseLessons[currentIndex + 1]
  }
  return undefined
}

export function getPreviousLesson(courseId: string, currentLessonId: string): Lesson | undefined {
  const courseLessons = getLessonsByCourseId(courseId)
  const currentIndex = courseLessons.findIndex((l) => l.id === currentLessonId)
  if (currentIndex > 0) {
    return courseLessons[currentIndex - 1]
  }
  return undefined
}
