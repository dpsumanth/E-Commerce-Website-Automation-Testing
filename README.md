# ShopSmart — E-Commerce Automation & AI QA Project

A clean, end-to-end **Quality Engineering** project combining a **React + JavaScript** e-commerce storefront, a **Java + Selenium + JUnit 5** Page Object Model (POM) automation suite, and an **AI-assisted test-case generation & evaluation metrics** module.

## Tech Stack
- **Frontend (Application Under Test):** React 19, JavaScript (ES Modules), Vite, CSS
- **UI Automation:** Java 21, Selenium WebDriver 4.29, JUnit 5, Maven (Page Object Model)
- **AI QA Evaluation:** Java (`QualityMetrics`) & Node.js (`scripts/generate-test-cases.mjs`) for Prompt Engineering + Precision, Recall, F1 Score, and Accuracy
- **CI/CD:** GitHub Actions (`.github/workflows/ci.yml`)

## Project Structure
```text
├── frontend/                              # React + JavaScript E-Commerce Storefront
│   ├── src/
│   │   ├── data/products.js               # Product catalog & promo codes (SAVE10, WELCOME20)
│   │   ├── components/
│   │   │   ├── Navbar.jsx                 # Search, category filter, Sign In, Cart badge
│   │   │   ├── ProductList.jsx            # Product grid & stock handling
│   │   │   ├── CartDrawer.jsx             # Qty updates, item removal, promo discount
│   │   │   ├── LoginModal.jsx             # Demo login validation
│   │   │   └── CheckoutModal.jsx          # Shipping form & order confirmation
│   │   └── App.jsx
├── automation-tests/                      # Java + Selenium + JUnit 5 Test Suite
│   ├── pom.xml
│   └── src/test/java/com/ecommerce/
│       ├── base/BaseTest.java             # Browser auto-detection (Edge/Chrome), headless/headed
│       ├── pages/                         # Page Object Model (BasePage, Home, Login, Cart, Checkout)
│       ├── tests/ECommerceFlowTest.java   # 6 End-to-End Selenium UI tests
│       └── ai/                            # QualityMetrics + QualityMetricsEvaluatorTest
├── scripts/
│   ├── generate-test-cases.mjs            # JS Prompt-template test generator + metrics report
│   └── generated-test-plan.json           # Generated test plan output
└── .github/workflows/ci.yml               # Automated CI pipeline
```

## How to Run Locally

### 1. Start the React + JavaScript E-Commerce App
```powershell
cd frontend
npm install
npm run build
npm run preview
```
The app runs at `http://localhost:4173`. (For hot-reload dev mode, run `npm run dev` on `http://localhost:5173`.)

### 2. Run the Java + Selenium Test Suite (in a second terminal)
```powershell
cd automation-tests
mvn test
```
Optional flags:
- Watch the browser UI live: `mvn test -Dheadless=false`
- Force Chrome or Edge: `mvn test -Dbrowser=edge` or `mvn test -Dbrowser=chrome`
- Custom URL (e.g., Vite dev server): `mvn test -DbaseUrl=http://localhost:5173`

### 3. Run the JavaScript AI Test-Case & Metrics Helper
```powershell
node scripts/generate-test-cases.mjs
```

## Automated Test Coverage
1. **Product Catalog & Details (`shouldLoadCatalogCheckAvailabilityAndOpenDetails`)** — Verifies all 12 products load, out-of-stock item (`Smart LED Desk Lamp`) has a disabled `Add to Cart` button, and the Product Detail modal displays title and availability.
2. **Search, Filters & Sorting (`shouldFilterAndSortProductsAccurately`)** — Tests category filter, price range filter (`Under $50`), `In Stock Only` toggle, `Price: Low to High` sorting, and keyword search.
3. **Auth, Registration & Password Validation (`shouldHandleRegistrationForgotPasswordAndLoginValidation`)** — Tests strong password validation, new user registration, logout, forgot-password reset, invalid login error, and valid login.
4. **Cart Stock Validation, Tax & Persistence (`shouldEnforceStockCalculateTaxAndPersistCartOnLogin`)** — Tests max stock limit enforcement, `SAVE10` coupon + 10% tax math (`$240.00 -> $237.60`), and cart persistence across login/logout.
5. **Payment Failure & Order Lifecycle (`shouldHandlePaymentFailureAndOrderLifecycle`)** — Simulates payment failure and retry recovery, tracks newly placed order, cancels order, and submits a return/refund request.
6. **Admin Dashboard (`shouldManageProductsOrdersAndUsersInAdminDashboard`)** — Signs in as admin (`admin@shopsmart.com` / `Admin@123`), adds a new product, updates customer order status, and blocks a user account.
7. **AI Quality Metrics (`shouldComputeAiEvaluationMetricsAccurately`)** — Computes Precision, Recall, F1 Score, and Accuracy on generated vs. expected test scenarios.

## Interview Walkthrough Talking Points
- **Why Page Object Model (POM)?** Separates UI locators (`data-testid` CSS selectors) and `WebDriverWait` interactions in `pages/` from assertions in `ECommerceFlowTest.java`, reducing maintenance if the React UI changes.
- **Synchronization:** Uses explicit `WebDriverWait` (`ExpectedConditions.visibilityOfElementLocated` and `elementToBeClickable`) in `BasePage.java` rather than brittle `Thread.sleep()`.
- **JavaScript + React Testability:** Added semantic `data-testid` attributes to interactive React components so Selenium locators do not break on CSS class or styling updates.
- **AI Quality Engineering Connection:** `scripts/generate-test-cases.mjs` demonstrates structured prompt construction for LLM test-case generation, while `QualityMetrics.java` evaluates generated scenarios against ground truth using **Precision, Recall, F1 Score, and Accuracy**.
