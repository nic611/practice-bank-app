# Practice Bank App

A React migration lab: a deliberately legacy banking frontend, incrementally modernised exercise by exercise. Started from React 16 / Webpack 4 / Enzyme; now running React 18 / Webpack 5 / React Testing Library with all 74 tests passing.

## Migration Progress

| Exercise | Scope | Status |
| --- | --- | --- |
| 1 | Webpack 4 → 5 (filesystem cache, devServer.static) | ✅ Done — 5.105.x |
| 2 | React 16 → 18 (createRoot, StrictMode, lifecycle cleanup) | ✅ Done — 18.3.1 |
| 3 | Enzyme → React Testing Library | ✅ Done — 6 suites / 67 tests green |
| 4 | BDD step definitions (jest-cucumber) for 3 Gherkin features | 🔨 login.feature bound — 7 scenarios green |
| 5 | Class components → Hooks | ⏳ In progress |

## Quick Start

```bash
npm install
npm start         # Development server at http://localhost:3000
npm test          # Run test suite
npm run coverage  # Generate coverage report
npm run build     # Production build
npm run lint      # ESLint check
```

**Demo Credentials:** `admin` / `password123`

## Tech Stack (Current State)

| Technology        | Was                    | Now                              |
| ----------------- | ---------------------- | -------------------------------- |
| React             | 16.14.0                | 18.3.1 (createRoot, StrictMode)  |
| Webpack           | 4.46.0                 | 5.105.x (filesystem cache)       |
| Testing           | Enzyme 3.11            | React Testing Library 14         |
| Redux             | 4.2.1 with `connect()` | 4.2.1 — hooks migration pending  |
| Target Browser    | IE11                   | Modern evergreen                 |
| Component Style   | Class components       | Hooks migration in progress      |

## Project Structure

```
practice-bank-app/
├── features/               # BDD Gherkin feature files
│   ├── login.feature
│   ├── dashboard.feature
│   └── transfer.feature
├── step-definitions/       # Cucumber step implementations (Exercise 4)
├── src/
│   ├── components/
│   │   ├── auth/          # LoginForm
│   │   ├── dashboard/     # Dashboard, SummaryCard, QuickActions
│   │   ├── transfer/      # TransferForm, TransferSummary
│   │   ├── accounts/      # AccountDetails
│   │   ├── transactions/  # TransactionRow, TransactionTable
│   │   ├── profile/       # UserProfile
│   │   ├── notifications/ # NotificationBanner
│   │   └── common/        # Button, Input, Modal, LoadingSpinner
│   ├── store/
│   │   ├── actions/
│   │   └── reducers/
│   ├── utils/
│   └── __tests__/
├── webpack.config.js      # Webpack 5 config (filesystem cache)
└── package.json
```

## Migration Exercises

Complete these exercises in order to progressively modernize the codebase.

---

### Exercise 1: Webpack 4 → 5

**Objective:** Upgrade build tooling to Webpack 5 for better performance and tree-shaking.

**Changes Required:**

| File                | Old Pattern                      | New Pattern                         |
| ------------------- | -------------------------------- | ----------------------------------- |
| `webpack.config.js` | `devServer.contentBase`          | `devServer.static`                  |
| `webpack.config.js` | No cache config                  | Add `cache: { type: 'filesystem' }` |
| `package.json`      | `webpack@^4.46.0`                | `webpack@^5.90.0`                   |
| `package.json`      | `html-webpack-plugin@^4.5.2`     | `html-webpack-plugin@^5.6.0`        |
| `package.json`      | `mini-css-extract-plugin@^1.6.2` | `mini-css-extract-plugin@^2.8.0`    |

**Example Diff:**

```diff
- devServer: {
-   contentBase: path.join(__dirname, 'public'),
+ devServer: {
+   static: {
+     directory: path.join(__dirname, 'public'),
+   },

+ cache: {
+   type: 'filesystem',
+ },
```

**Verification:**

```bash
npm run build  # Should complete without warnings
```

---

### Exercise 2: React 16 → 18

**Objective:** Migrate to React 18 for concurrent features and improved performance.

**Changes Required:**

1. **Update Root Rendering** (`src/index.js`):

```diff
- import ReactDOM from 'react-dom';
+ import { createRoot } from 'react-dom/client';

- ReactDOM.render(<App />, document.getElementById('root'));
+ const root = createRoot(document.getElementById('root'));
+ root.render(<App />);
```

2. **Add StrictMode** (`src/index.js`):

```diff
+ import { StrictMode } from 'react';
+ root.render(
+   <StrictMode>
      <Provider store={store}>
        <App />
      </Provider>
+   </StrictMode>
+ );
```

3. **Migrate Deprecated Lifecycle Methods:**

| Component          | Deprecated Pattern                  | Migration Target              |
| ------------------ | ----------------------------------- | ----------------------------- |
| `Dashboard.jsx`    | `componentWillMount()`              | `useEffect(() => {}, [])`     |
| `LoginForm.jsx`    | Manual event binding in constructor | Arrow functions or hooks      |
| `TransferForm.jsx` | `this.setState` callbacks           | `useEffect` with dependencies |

**Files to Modify:**

- `package.json` (update React/ReactDOM to `^18.2.0`)
- `src/index.js` (new root API)
- `src/components/dashboard/Dashboard.jsx` (remove `componentWillMount`)
- `src/setupTests.js` (remove Enzyme adapter)

**Verification:**

```bash
npm start  # No React 18 warnings in console
```

---

### Exercise 3: Enzyme → React Testing Library

**Objective:** Migrate tests to React Testing Library for better accessibility-focused testing.

**Pattern Mapping:**

| Enzyme                          | React Testing Library           | Use Case                    |
| ------------------------------- | ------------------------------- | --------------------------- |
| `shallow(<Component />)`        | `render(<Component />)`         | Component rendering         |
| `mount(<Component />)`          | `render(<Component />)`         | Full DOM rendering          |
| `wrapper.find('.class')`        | `screen.getByRole('button')`    | Query by role (accessible)  |
| `wrapper.find('[data-testid]')` | `screen.getByTestId('id')`      | Query by test ID            |
| `wrapper.text()`                | `screen.getByText('text')`      | Query by text               |
| `wrapper.simulate('click')`     | `fireEvent.click(element)`      | Simulate events (sync)      |
| `wrapper.simulate('change')`    | `userEvent.type(input, 'text')` | Simulate user input (async) |
| `wrapper.props()`               | Direct prop checking not needed | Focus on behavior           |
| `wrapper.state()`               | N/A (test behavior, not state)  | Black-box testing           |

**Setup Changes:**

```diff
// src/setupTests.js
- import { configure } from 'enzyme';
- import Adapter from 'enzyme-adapter-react-16';
- configure({ adapter: new Adapter() });

+ import '@testing-library/jest-dom';
```

**Example Test Migration:**

```diff
// Before (Enzyme)
- import { shallow } from 'enzyme';
- const wrapper = shallow(<LoginForm {...props} />);
- expect(wrapper.find('input[name="username"]').length).toBe(1);
- wrapper.find('form').simulate('submit');

// After (RTL)
+ import { render, screen, fireEvent } from '@testing-library/react';
+ render(<LoginForm {...props} />);
+ expect(screen.getByLabelText('Username')).toBeInTheDocument();
+ fireEvent.submit(screen.getByRole('form'));
```

**Files to Modify:**

- `package.json` (add `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`)
- `src/setupTests.js`
- All test files (6 total)

**Verification:**

```bash
npm test -- --coverage
# All tests pass with RTL
```

---

### Exercise 4: BDD with Cucumber

**Objective:** Implement step definitions for the 3 Gherkin feature files using React Testing Library.

**Feature Files Provided:**

- `features/login.feature` (7 scenarios)
- `features/dashboard.feature` (10 scenarios)
- `features/transfer.feature` (11 scenarios)

**Step Definition Pattern:**

```javascript
// step-definitions/login.steps.js
import { Given, When, Then } from "@cucumber/cucumber";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import LoginForm from "../src/components/auth/LoginForm";
import { createStore } from "redux";

Given("I am on the login page", function () {
  const store = createStore(/* mock reducer */);
  render(
    <Provider store={store}>
      <LoginForm />
    </Provider>,
  );
});

When("I enter {string} as username", function (username) {
  const input = screen.getByLabelText("Username");
  fireEvent.change(input, { target: { value: username } });
});

Then("I should see an error message {string}", async function (message) {
  await waitFor(() => {
    expect(screen.getByText(message)).toBeInTheDocument();
  });
});
```

**Files to Create:**

- `step-definitions/login.steps.js`
- `step-definitions/dashboard.steps.js`
- `step-definitions/transfer.steps.js`
- `cucumber.js` (config file)

**Dependencies to Add:**

```bash
npm install --save-dev @cucumber/cucumber
```

**Verification:**

```bash
npx cucumber-js
# All scenarios pass
```

---

### Exercise 5: Class Components → Hooks

**Objective:** Convert all class components to functional components with hooks.

**Conversion Reference:**

| Class Pattern                               | Hooks Pattern                              | Notes                   |
| ------------------------------------------- | ------------------------------------------ | ----------------------- |
| `class Component extends React.Component`   | `function Component()`                     | Function declaration    |
| `constructor(props)`                        | Direct function params                     | No constructor needed   |
| `this.state = { ... }`                      | `const [state, setState] = useState(...)`  | Separate hook per state |
| `this.setState({ key: value })`             | `setState(value)`                          | Direct state update     |
| `componentDidMount()`                       | `useEffect(() => {}, [])`                  | Empty deps = mount only |
| `componentWillUnmount()`                    | `useEffect(() => { return () => {} }, [])` | Cleanup function        |
| `componentDidUpdate(prevProps)`             | `useEffect(() => {}, [deps])`              | Deps = watch changes    |
| `this.props.propName`                       | Direct destructuring `{ propName }`        | No `this`               |
| `connect(mapState, mapDispatch)(Component)` | `useSelector`, `useDispatch`               | Redux hooks             |
| `.bind(this)` in constructor                | Arrow functions                            | No binding needed       |

**Example Migration:**

```diff
- class LoginForm extends Component {
-   constructor(props) {
-     super(props);
-     this.state = { username: '', password: '' };
-     this.handleSubmit = this.handleSubmit.bind(this);
-   }
-   handleSubmit(e) {
-     this.props.loginRequest(this.state.username, this.state.password);
-   }
-   render() {
-     return <form onSubmit={this.handleSubmit}>...</form>;
-   }
- }
- export default connect(mapStateToProps, mapDispatchToProps)(LoginForm);

+ function LoginForm() {
+   const [username, setUsername] = useState('');
+   const [password, setPassword] = useState('');
+   const dispatch = useDispatch();
+   const { loading, error } = useSelector(state => state.auth);
+
+   const handleSubmit = (e) => {
+     e.preventDefault();
+     dispatch(loginRequest(username, password));
+   };
+
+   return <form onSubmit={handleSubmit}>...</form>;
+ }
+ export default LoginForm;
```

**All Components to Convert:**

- `LoginForm.jsx` (class → function, connect → hooks)
- `Dashboard.jsx` (class → function, componentWillMount → useEffect)
- `TransferForm.jsx` (class → function, multi-state → useState)
- `SummaryCard.jsx`, `QuickActions.jsx`, etc. (if class-based)

**Verification:**

```bash
npm test
npm start  # Check for runtime warnings
```

---

## Deprecated Patterns Reference

| Component           | Current Pattern          | Deprecated Feature     | Target Pattern               |
| ------------------- | ------------------------ | ---------------------- | ---------------------------- |
| `Dashboard.jsx`     | Class component          | `componentWillMount()` | `useEffect(() => {}, [])`    |
| `LoginForm.jsx`     | `connect()` HOC          | Redux connect          | `useSelector`, `useDispatch` |
| `TransferForm.jsx`  | `this.setState`          | Class state management | `useState` hook              |
| All components      | `var` declarations       | ES5 syntax             | `const`/`let`                |
| All components      | `.bind(this)`            | Manual binding         | Arrow functions              |
| `webpack.config.js` | `contentBase`            | Webpack 4 API          | `static` (Webpack 5)         |
| Tests               | Enzyme `shallow`/`mount` | Unmaintained library   | RTL `render`                 |

## Test Coverage Target

Maintain **85%+** coverage across all metrics:

- **Branches:** 85%
- **Functions:** 85%
- **Lines:** 85%
- **Statements:** 85%

Current threshold: 75% (increase after Exercise 3)

## Learning Resources

- [React 18 Upgrade Guide](https://react.dev/blog/2022/03/08/react-18-upgrade-guide)
- [React Testing Library Docs](https://testing-library.com/docs/react-testing-library/intro/)
- [Webpack 5 Migration Guide](https://webpack.js.org/migrate/5/)
- [Cucumber.js Documentation](https://github.com/cucumber/cucumber-js)
- [Redux Hooks API](https://react-redux.js.org/api/hooks)

## Tips for Success

1. **Run tests after each change** to catch regressions early
2. **Complete exercises in order** — each builds on the previous
3. **Use git branches** for each exercise to isolate changes
4. **Read deprecation warnings** in the console carefully
5. **Compare before/after patterns** using git diff

---

**Built with intentional legacy patterns for educational purposes.**
