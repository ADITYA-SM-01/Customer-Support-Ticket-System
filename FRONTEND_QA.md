# Frontend Q&A - Customer Support Ticket System (CSTS)

**Simple Technical Questions & Answers for Viva Preparation**

---

## 1. REACT BASICS

### Q1: What is React?
**A:** React is a JavaScript library for building user interfaces. It helps create reusable components and efficiently updates the UI when data changes.

### Q2: Why did you use React for this project?
**A:** Because React offers:
- Component-based architecture (reusable code)
- Virtual DOM for fast rendering
- Large community support
- Easy integration with backend APIs

### Q3: What are React components?
**A:** Components are reusable pieces of UI. Like building blocks. Example: Navbar, Sidebar, TicketCard are all components.

### Q4: What is the difference between functional and class components?
**A:** 
- **Functional components**: Simple functions that return JSX (we use these)
- **Class components**: ES6 classes with more boilerplate (older approach)

### Q5: What are React Hooks?
**A:** Hooks let you use React features in functional components. Common hooks:
- `useState` - manage component state
- `useEffect` - side effects (API calls, timers)
- `useContext` - access global state
- `useNavigate` - programmatic navigation

---

## 2. PROJECT STRUCTURE

### Q6: How many pages are in your frontend?
**A:** 20+ pages including:
- Landing page
- Login/Register
- Dashboard
- Ticket List, Detail, Create
- Profile
- Admin pages (User Management, Audit Trail)
- Public pages (Product, Features, Documentation, etc.)

### Q7: What is the folder structure?
**A:**
```
src/
├── components/    (Layout, Navbar, Sidebar)
├── pages/        (All page components)
├── context/      (AuthContext for authentication)
├── utils/        (api.js for Axios configuration)
└── App.js        (Main routing)
```

### Q8: How did you organize your code?
**A:** By feature and purpose:
- Reusable components in `components/`
- Page-specific code in `pages/`
- Global state in `context/`
- API calls configuration in `utils/`

---

## 3. ROUTING

### Q9: What is React Router?
**A:** React Router enables navigation between different pages without refreshing the browser (Single Page Application).


### Q10: How did you implement routing?
**A:** Using React Router v6 in `App.js`:
```javascript
<Routes>
  <Route path="/" element={<Landing />} />
  <Route path="/login" element={<Login />} />
  <Route path="/dashboard" element={<Dashboard />} />
</Routes>
```

### Q11: What are Protected Routes?
**A:** Routes that require authentication. If user is not logged in, they redirect to login page.

### Q12: How did you protect routes?
**A:** Created a `PrivateRoute` component that:
1. Checks if user is authenticated
2. If yes → show the page
3. If no → redirect to login

### Q13: What is role-based routing?
**A:** Different users see different pages based on their role:
- **Customer**: Can create tickets, view own tickets
- **Agent**: Can view all domain tickets, update status
- **Admin**: Full access including user management

---

## 4. AUTHENTICATION

### Q14: How does login work in your project?
**A:** 
1. User enters email and password
2. Send POST request to `/api/auth/login`
3. Backend returns JWT token
4. Store token in localStorage
5. Use token for all future API requests

### Q15: What is JWT?
**A:** JSON Web Token - a secure way to transmit information between client and server. Contains user data and expires after 7 days.

### Q16: Where do you store the JWT token?
**A:** In browser's localStorage, so it persists even after page refresh.

### Q17: How do you send token with API requests?
**A:** Using Axios interceptors - automatically adds token to every request header:
```javascript
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

### Q18: What is AuthContext?
**A:** A React Context that stores authentication state globally (user info, token, login/logout functions). All components can access it using `useAuth()` hook.

---

## 5. STATE MANAGEMENT

### Q19: What is state in React?
**A:** State is data that changes over time. When state changes, React re-renders the component.

### Q20: How do you manage state in your project?
**A:** Two ways:
- **Context API**: For global authentication state
- **TanStack Query**: For server data (tickets, users)

### Q21: What is TanStack Query?
**A:** A library for fetching, caching, and updating server data. It handles loading states, errors, and automatic refetching.

### Q22: Why use TanStack Query?
**A:** 
- Automatic caching (don't fetch same data twice)
- Loading and error states handled automatically
- Background refetching keeps data fresh
- Less code than traditional useState + useEffect

### Q23: What is useQuery?
**A:** A hook from TanStack Query to fetch data:
```javascript
const { data, isLoading, error } = useQuery({
  queryKey: ['tickets'],
  queryFn: () => api.get('/tickets')
});
```

### Q24: What is useMutation?
**A:** A hook for creating/updating/deleting data:
```javascript
const mutation = useMutation({
  mutationFn: (data) => api.post('/tickets', data),
  onSuccess: () => {
    // Refetch tickets after creating new one
  }
});
```

---

## 6. API INTEGRATION

### Q25: How do you connect frontend to backend?
**A:** Using Axios HTTP client. Configured in `utils/api.js` with base URL pointing to backend (http://localhost:5000/api).

### Q26: What is Axios?
**A:** A promise-based HTTP client for making API requests (GET, POST, PUT, DELETE).

### Q27: How do you handle API errors?
**A:** Using Axios interceptors:
- Catch 401 errors → redirect to login
- Show error messages using toast notifications
- Display errors in UI

### Q28: What APIs does your frontend call?
**A:** 
- Auth: `/api/auth/login`, `/api/auth/register`
- Tickets: `/api/tickets` (GET, POST, PUT)
- Users: `/api/users` (admin only)
- Profile: `/api/users/profile`

---

## 7. TICKET MANAGEMENT

### Q29: How does ticket creation work?
**A:**
1. User fills form (subject, description, priority, category)
2. Form validation checks required fields
3. Send POST request to `/api/tickets`
4. Show success message
5. Redirect to ticket list

### Q30: How do you display tickets?
**A:** In `TicketList.js`:
- Fetch tickets using `useQuery`
- Display in a table
- Filter by status/priority
- Color-coded badges for status

### Q31: How do you view ticket details?
**A:** Click on ticket → navigate to `/tickets/:id` → fetch single ticket with comments using `useQuery`.

### Q32: How do you add comments?
**A:** In `TicketDetail.js`:
- Text area for comment
- Submit button
- Use `useMutation` to POST comment
- Auto-refresh ticket after comment added

### Q33: Can customers delete tickets?
**A:** No, delete functionality was removed from frontend for security.

---

## 8. UI/UX DESIGN

### Q34: Is your application responsive?
**A:** Yes, mobile-first design using CSS media queries. Works on mobile, tablet, and desktop.

### Q35: What CSS approach did you use?
**A:** Plain CSS with separate `.css` files for each component/page.

### Q36: How do you show loading states?
**A:** 
- Spinner/loading indicator while `isLoading` is true
- Disabled buttons during submission
- Skeleton screens for better UX

### Q37: How do you show success/error messages?
**A:** Using React Toastify library:
```javascript
toast.success('Ticket created successfully!');
toast.error('Failed to create ticket');
```

### Q38: What are status badges?
**A:** Color-coded labels showing ticket status:
- OPEN → Blue
- IN_PROGRESS → Yellow
- RESOLVED → Green
- CLOSED → Gray

---

## 9. ROLE-BASED UI

### Q39: What is role-based UI?
**A:** Different users see different features based on their role.

### Q40: What can a Customer do?
**A:**
- Create tickets
- View own tickets only
- Add comments to own tickets
- Update profile

### Q41: What can an Agent do?
**A:**
- View all tickets in their domain
- Update ticket status
- Add comments to any ticket
- Cannot create/delete users

### Q42: What can an Admin do?
**A:**
- Everything Agent can do
- Manage users (create/edit/delete)
- View audit trail
- Full system access

### Q43: How do you hide features from customers?
**A:** Conditional rendering based on user role:
```javascript
{user.role === 'admin' && (
  <Link to="/admin/users">User Management</Link>
)}
```

---

## 10. FORMS & VALIDATION

### Q44: How do you handle form inputs?
**A:** Using controlled components with `useState`:
```javascript
const [subject, setSubject] = useState('');
<input value={subject} onChange={(e) => setSubject(e.target.value)} />
```

### Q45: How do you validate forms?
**A:** 
- Check required fields before submit
- Validate email format
- Password length check (min 6 characters)
- Show error messages for invalid inputs

### Q46: What happens after form submission?
**A:**
1. Validate data
2. Disable submit button
3. Send API request
4. Show loading spinner
5. On success: show toast, redirect
6. On error: show error message

---

## 11. PERFORMANCE

### Q47: How did you optimize performance?
**A:**
- Lazy loading routes (load pages only when needed)
- TanStack Query caching (reduce API calls)
- Code splitting
- Memoization of components

### Q48: What is lazy loading?
**A:** Loading code only when needed, not all at once:
```javascript
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
```

### Q49: How does caching improve performance?
**A:** TanStack Query caches API responses. If you visit a page twice, it uses cached data instead of fetching again.

---

## 12. LIBRARIES USED

### Q50: What npm packages did you use?
**A:**
- **react**: UI library
- **react-router-dom**: Routing
- **@tanstack/react-query**: State management
- **axios**: HTTP requests
- **react-toastify**: Toast notifications
- **lucide-react**: Icons
- **date-fns**: Date formatting

### Q51: Why use Lucide React for icons?
**A:** Lightweight, customizable, 1000+ icons, easy to use.

### Q52: What is date-fns?
**A:** Library for formatting dates. Example: "2 hours ago", "Jan 15, 2025".

---

## 13. DEPLOYMENT & BUILD

### Q53: How do you build the frontend?
**A:** Run `npm run build` - creates optimized production files in `build/` folder.

### Q54: What is the build folder?
**A:** Contains minified, optimized HTML, CSS, JS files ready for deployment.

### Q55: Where can you deploy React apps?
**A:** Vercel, Netlify, AWS S3, Heroku, GitHub Pages, etc.

---

## 14. TESTING

### Q56: How did you test your frontend?
**A:** 
- Manual testing (clicking through all features)
- Tested on different browsers (Chrome, Firefox)
- Tested on different devices (mobile, tablet)
- Checked API integration with backend

### Q57: What testing libraries can be used?
**A:** Jest (unit tests), React Testing Library (component tests), Cypress (end-to-end tests).

---

## 15. CHALLENGES & LEARNING

### Q58: What challenges did you face?
**A:**
- Managing authentication state across pages → Solved with Context API
- Handling API errors gracefully → Solved with Axios interceptors
- Role-based UI logic → Solved with conditional rendering

### Q59: What did you learn from this project?
**A:**
- React component architecture
- JWT authentication flow
- API integration with Axios
- State management with TanStack Query
- Protected routing
- Responsive design

### Q60: What would you improve?
**A:**
- Add unit tests
- Implement real-time notifications (WebSockets)
- Add file upload for attachments
- Dark mode toggle
- Better accessibility (WCAG compliance)

---

## QUICK REFERENCE CARD

| Topic | Key Points |
|-------|-----------|
| **React** | UI library, component-based, virtual DOM |
| **Routing** | React Router v6, protected routes, role-based |
| **Auth** | JWT tokens, localStorage, AuthContext |
| **State** | Context API + TanStack Query |
| **API** | Axios with interceptors, base URL config |
| **Pages** | 20+ pages (Landing, Auth, Dashboard, Tickets, Admin) |
| **Roles** | Customer, Agent, Admin with different permissions |
| **UI/UX** | Responsive, toast notifications, color-coded badges |
| **Performance** | Lazy loading, caching, code splitting |
| **Build** | `npm run build` creates production bundle |

---

**Good Luck with Your Viva! 🚀**
