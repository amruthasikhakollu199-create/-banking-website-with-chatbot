// Local AI Banking Assistant Engine

const INTENTS = [
  {
    name: 'transfer',
    keywords: ['transfer', 'send money', 'send funds', 'wire transfer', 'pay someone', 'transferring'],
    response: 'To transfer money, open the Transfer page from the dashboard menu, enter the recipient account number, enter the amount, review the details, and click Transfer. The transaction will be recorded automatically.'
  },
  {
    name: 'deposit',
    keywords: ['deposit', 'add money', 'add funds', 'load cash', 'depositing'],
    response: 'Navigate to the Deposit section from the dashboard. Enter the deposit amount and submit. Your account balance will update immediately after a successful transaction.'
  },
  {
    name: 'withdraw',
    keywords: ['withdraw', 'get cash', 'take out money', 'cash out', 'withdrawing'],
    response: 'To withdraw money, open the Deposit/Withdraw section from the dashboard menu. Select the Withdraw tab, enter the amount you wish to withdraw, and click Submit. Note that you must have sufficient funds in your account.'
  },
  {
    name: 'dashboard',
    keywords: ['dashboard', 'account overview', 'home page', 'overview', 'statistics', 'stats', 'show me dashboard'],
    response: 'The dashboard displays your current balance, recent transactions, account details, and banking activity statistics.'
  },
  {
    name: 'register',
    keywords: ['register', 'sign up', 'create account', 'join', 'open account', 'new user'],
    response: 'To register a new banking account, click on "Sign Up" or "Register" on the landing page. Fill in your name, email, and password. Upon successful registration, the system will automatically allocate a unique 8-digit account number to you and credit a default $1,000.00 mock balance.'
  },
  {
    name: 'login',
    keywords: ['login', 'sign in', 'log in', 'access account', 'enter website'],
    response: 'To log in to the banking system, navigate to the login page, enter your registered email address and password, and click the Login button. A JWT token will be generated to securely authenticate your session.'
  },
  {
    name: 'password',
    keywords: ['password issues', 'forgot password', 'reset password', 'change password', 'wrong password'],
    response: 'If you are experiencing password issues, please contact our system administrator. For demo purposes, you can create a new account via the Registration page if you forgot your credentials.'
  },
  {
    name: 'history',
    keywords: ['history', 'transactions list', 'recent transactions', 'view statements', 'statement', 'records'],
    response: 'You can view your complete transaction history by clicking the "Transaction History" link on the dashboard sidebar. You will see a chronological log of all deposits, withdrawals, and transfers with transaction IDs and status indicators.'
  },
  {
    name: 'account_number',
    keywords: ['account number', 'where is my account number', 'my routing number', 'check account number'],
    response: 'Your unique 8-digit account number is generated at registration and is displayed on the Dashboard header and Sidebar. It is required for other users to transfer money to you.'
  },
  {
    name: 'security',
    keywords: ['security', 'secure', 'safe', 'hacked', 'protect', 'jwt', 'encryption'],
    response: 'Our platform enforces state-of-the-art security features including bcrypt password hashing, JSON Web Tokens (JWT) for protected sessions, strict input validation, rate limiting to prevent brute force attacks, and error-handling mechanisms.'
  },
  {
    name: 'status_meanings',
    keywords: ['status', 'transaction status', 'failed meaning', 'success meaning', 'pending'],
    response: 'Transactions can have two main statuses: "success" means the transaction was executed and balances were updated; "failed" occurs if there are insufficient funds or database errors. Failed transactions are still recorded in history for auditing purposes.'
  },
  {
    name: 'navigation',
    keywords: ['navigation', 'pages', 'where is', 'how to navigate', 'menu'],
    response: 'You can navigate the website using the Sidebar menu. "Dashboard" provides an account summary and statistics, "Deposit / Withdraw" manages cash flow, "Transfer" facilitates peer-to-peer transfers, and "Transaction History" provides audit logs. Admins also see an "Admin Panel" link.'
  },
  {
    name: 'general_info',
    keywords: ['bank name', 'what is this website', 'banking terminology', 'interest rate'],
    response: 'This is Antigravity Demo Bank, a modern, highly secure banking simulation application. We support standard retail operations such as deposits, withdrawals, and account-to-account transfers with immediate real-time settlement.'
  }
];

const GREETINGS = ['hello', 'hi', 'hey', 'greetings', 'yo', 'good morning', 'good afternoon', 'good evening'];
const THANKS = ['thank you', 'thanks', 'cool', 'awesome', 'great', 'helped'];

export const processChatMessage = (message, currentPage = '') => {
  if (!message || typeof message !== 'string') {
    return 'I did not receive a clear message. How can I help you today?';
  }

  const normalized = message.toLowerCase().trim();

  // 1. Check Greetings
  if (GREETINGS.some(greet => normalized === greet || normalized.startsWith(greet + ' '))) {
    let welcome = 'Hello! I am your AI Banking Assistant. How can I help you manage your accounts today?';
    if (currentPage) {
      welcome += ` I see you are currently viewing the **${formatPageName(currentPage)}** page.`;
    }
    return welcome;
  }

  // 2. Check Thanks
  if (THANKS.some(thank => normalized.includes(thank))) {
    return "You are very welcome! It is my pleasure to assist. Let me know if you need help with anything else.";
  }

  // 3. NLP Intent Scoring
  let bestIntent = null;
  let maxMatches = 0;

  for (const intent of INTENTS) {
    let matches = 0;
    for (const keyword of intent.keywords) {
      if (normalized.includes(keyword)) {
        // Give higher weight if exact keyword match
        matches += keyword.split(' ').length;
      }
    }
    if (matches > maxMatches) {
      maxMatches = matches;
      bestIntent = intent;
    }
  }

  // 4. Formulate response
  if (bestIntent && maxMatches > 0) {
    let responseText = bestIntent.response;
    
    // Inject page-context specific prompt if relevant
    if (currentPage) {
      const pageName = formatPageName(currentPage);
      if (bestIntent.name === 'dashboard' && currentPage.includes('dashboard') && !currentPage.includes('admin')) {
        responseText = `You are looking at the Dashboard right now. ${responseText} You can check your available balance in the primary balance card above.`;
      } else if (bestIntent.name === 'transfer' && currentPage.includes('transfer')) {
        responseText = `You are currently on the Transfer page! Enter the receiver's 8-digit account number in the field, type the amount, write a reference note, and press "Transfer" to execute immediately.`;
      } else if (bestIntent.name === 'deposit' && currentPage.includes('deposit-withdraw')) {
        responseText = `You are on the Deposit page. Simply enter the amount in the form on your screen and click Deposit. Your balance will be credited instantly.`;
      }
    }
    return responseText;
  }

  // 5. Fallback context-aware response
  if (currentPage) {
    const pageName = formatPageName(currentPage);
    return `I'm not completely sure about that, but since you are on the **${pageName}** page, you can access the primary functions here. You can ask me how to perform deposits, withdrawals, transfers, or request navigation instructions.`;
  }

  return "I apologize, but I didn't quite catch that. You can ask me things like 'How do I transfer money?', 'How do I deposit money?', or 'Explain the dashboard features' and I will guide you step-by-step.";
};

// Helper to format pathnames to readable page names
const formatPageName = (path) => {
  if (!path || path === '/') return 'Landing';
  if (path.includes('dashboard')) return 'User Dashboard';
  if (path.includes('transfer')) return 'Transfer Money';
  if (path.includes('deposit-withdraw')) return 'Deposit & Withdraw';
  if (path.includes('history')) return 'Transaction History';
  if (path.includes('admin')) return 'Admin Panel';
  if (path.includes('login')) return 'Login';
  if (path.includes('register')) return 'Registration';
  return 'Banking Console';
};
