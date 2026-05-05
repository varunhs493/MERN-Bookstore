import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './App.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)
}

const getStoredJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch (_error) {
    return fallback
  }
}

const authHeader = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
})

function AppShell() {
  const navigate = useNavigate()
  const [token, setToken] = useState(() => localStorage.getItem('token') || '')
  const [user, setUser] = useState(() => getStoredJson('user', null))
  const [cart, setCart] = useState(() => getStoredJson('cart', []))
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [filters, setFilters] = useState({ search: '', genre: '', sort: 'latest' })

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    if (token) {
      localStorage.setItem('token', token)
    } else {
      localStorage.removeItem('token')
    }
  }, [token])

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [user])

  const fetchBooks = async () => {
    try {
      setLoading(true)
      const response = await axios.get(`${API_URL}/books`, { params: filters })
      setBooks(response.data.data)
      setError('')
    } catch (_fetchError) {
      setError('Unable to fetch catalog. Check server and database status.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [filters.search, filters.genre, filters.sort])

  const genres = useMemo(() => {
    return [...new Set(books.map((book) => book.genre))]
  }, [books])

  const cartTotals = useMemo(() => {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0)
    const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return { totalItems, totalPrice }
  }, [cart])

  const onLogin = async (payload) => {
    const response = await axios.post(`${API_URL}/auth/login`, payload)
    setToken(response.data.token)
    setUser(response.data.data)
  }

  const onRegister = async (payload) => {
    const response = await axios.post(`${API_URL}/auth/register`, payload)
    setToken(response.data.token)
    setUser(response.data.data)
  }

  const onLogout = () => {
    setToken('')
    setUser(null)
    navigate('/login')
  }

  const addToCart = (book) => {
    setCart((current) => {
      const existing = current.find((item) => item._id === book._id)
      if (existing) {
        return current.map((item) =>
          item._id === book._id ? { ...item, quantity: item.quantity + 1 } : item
        )
      }

      return [...current, { _id: book._id, title: book.title, price: book.price, quantity: 1 }]
    })
  }

  const removeFromCart = (id) => {
    setCart((current) => current.filter((item) => item._id !== id))
  }

  const createBook = async (payload) => {
    await axios.post(
      `${API_URL}/books`,
      {
        ...payload,
        price: Number(payload.price),
        stock: Number(payload.stock),
      },
      authHeader(token)
    )
    fetchBooks()
  }

  const deleteBook = async (id) => {
    await axios.delete(`${API_URL}/books/${id}`, authHeader(token))
    fetchBooks()
  }

  const clearCart = () => {
    setCart([])
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="brand-label">BookCommerce</p>
          <h1 className="brand-title">Modern Book Ecommerce</h1>
        </div>
        <nav className="nav-links">
          <Link to="/store">Store</Link>
          {!user && <Link to="/login">Login</Link>}
          {!user && <Link to="/register">Register</Link>}
          {user?.role === 'admin' && <Link to="/admin">Admin</Link>}
          {user && <button onClick={onLogout}>Logout</button>}
        </nav>
      </header>

      <Routes>
        <Route
          path="/"
          element={
            user ? <Navigate to="/store" replace /> : <WelcomePage />
          }
        />
        <Route
          path="/store"
          element={
            <HomePage
              books={books}
              loading={loading}
              error={error}
              onRetry={fetchBooks}
              filters={filters}
              setFilters={setFilters}
              genres={genres}
              cart={cart}
              cartTotals={cartTotals}
              addToCart={addToCart}
              removeFromCart={removeFromCart}
              user={user}
              goToCheckout={() => navigate(user ? '/checkout' : '/login')}
              formatINR={formatINR}
            />
          }
        />
        <Route
          path="/login"
          element={
            user ? <Navigate to="/store" replace /> : <AuthPage title="Customer or Admin Login" onSubmit={onLogin} />
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/store" replace />
            ) : (
              <AuthPage title="Create Customer Account" onSubmit={onRegister} isRegister />
            )
          }
        />
        <Route
          path="/admin"
          element={
            user?.role === 'admin' ? (
              <AdminPage books={books} onCreate={createBook} onDelete={deleteBook} formatINR={formatINR} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
        <Route
          path="/checkout"
          element={
            user ? (
              <CheckoutPage
                cart={cart}
                cartTotals={cartTotals}
                user={user}
                clearCart={clearCart}
                formatINR={formatINR}
              />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>
    </div>
  )
}

function WelcomePage() {
  return (
    <main className="welcome-wrap">
      <section className="welcome-card">
        <p className="hero-tag">Welcome to BookCommerce</p>
        <h2>Login or Register to Start Shopping</h2>
        <p className="welcome-text">
          Sign in first for a smoother checkout experience with saved cart and delivery details.
        </p>
        <div className="welcome-actions">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </section>
    </main>
  )
}

function HomePage({
  books,
  loading,
  error,
  onRetry,
  filters,
  setFilters,
  genres,
  cart,
  cartTotals,
  addToCart,
  removeFromCart,
  user,
  goToCheckout,
  formatINR,
}) {
  return (
    <main className="grid-layout">
      <section className="catalog-section">
        <div className="hero-banner">
          <p className="hero-tag">Fresh arrivals and best sellers</p>
          <h2>Discover your next favorite read</h2>
          <p>Filter by title, author, genre, and pricing to shop like a real storefront.</p>
        </div>

        <div className="filter-bar">
          <input
            value={filters.search}
            onChange={(event) => setFilters((current) => ({ ...current, search: event.target.value }))}
            placeholder="Search by title or author"
          />
          <select
            value={filters.genre}
            onChange={(event) => setFilters((current) => ({ ...current, genre: event.target.value }))}
          >
            <option value="">All genres</option>
            {genres.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
          <select
            value={filters.sort}
            onChange={(event) => setFilters((current) => ({ ...current, sort: event.target.value }))}
          >
            <option value="latest">Newest</option>
            <option value="priceAsc">Price low to high</option>
            <option value="priceDesc">Price high to low</option>
          </select>
        </div>

        {loading && <p>Loading catalog...</p>}
        {error && (
          <div className="catalog-error">
            <p className="error-text">{error}</p>
            <button type="button" onClick={onRetry} className="retry-btn">
              Retry Catalog
            </button>
          </div>
        )}

        <div className="catalog-grid">
          {books.map((book) => (
            <article key={book._id} className="product-card">
              <img src={book.image} alt={book.title} />
              <div>
                <h3>{book.title}</h3>
                <p className="author-text">{book.author}</p>
                <p className="desc-text">{book.description || 'A must-read title for your collection.'}</p>
                <p className="meta-row">{book.genre} | Stock: {book.stock}</p>
              </div>
              <div className="card-bottom">
                <p className="price">{formatINR(book.price)}</p>
                <button onClick={() => addToCart(book)}>Add to cart</button>
              </div>
            </article>
          ))}
        </div>
      </section>

      <aside className="cart-panel">
        <h3>Shopping Cart</h3>
        {!user && <p className="hint">Login as customer to personalize your experience.</p>}
        {cart.length === 0 && <p>Your cart is empty.</p>}
        {cart.map((item) => (
          <div key={item._id} className="cart-item">
            <div>
              <p>{item.title}</p>
              <small>{item.quantity} x {formatINR(item.price)}</small>
            </div>
            <button onClick={() => removeFromCart(item._id)}>Remove</button>
          </div>
        ))}
        <div className="cart-total">
          <p>Items: {cartTotals.totalItems}</p>
          <p>Total: {formatINR(cartTotals.totalPrice)}</p>
        </div>
        <button className="checkout-btn" disabled={cart.length === 0} onClick={goToCheckout}>
          Proceed to Checkout
        </button>
      </aside>
    </main>
  )
}

function CheckoutPage({ cart, cartTotals, user, clearCart, formatINR }) {
  const navigate = useNavigate()
  const [orderPlaced, setOrderPlaced] = useState(false)
  const [address, setAddress] = useState('')

  const placeOrder = () => {
    if (!address.trim()) {
      return
    }

    setOrderPlaced(true)
    clearCart()
  }

  if (cart.length === 0 && !orderPlaced) {
    return (
      <main className="checkout-wrap">
        <section className="checkout-card">
          <h2>Checkout</h2>
          <p>Your cart is empty. Add books before checkout.</p>
          <button onClick={() => navigate('/store')}>Back to Store</button>
        </section>
      </main>
    )
  }

  return (
    <main className="checkout-wrap">
      <section className="checkout-card">
        <h2>Simple Checkout</h2>
        <p className="checkout-note">{user ? `Ordering as ${user.name}` : 'Guest checkout'}</p>
        <p className="payment-note">
          Payment update: Only Cash on Delivery is available as of now. Online payment options will
          be introduced soon.
        </p>

        {!orderPlaced && (
          <>
            <div className="checkout-address-block">
              <label htmlFor="deliveryAddress">Delivery Address</label>
              <textarea
                id="deliveryAddress"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                placeholder="Enter full delivery address"
                rows="3"
                required
              />
              {!address.trim() && <p className="address-warning">Address is required to place the order.</p>}
            </div>

            <div className="checkout-items">
              {cart.map((item) => (
                <div key={item._id} className="checkout-item-row">
                  <p>{item.title}</p>
                  <p>{item.quantity} x {formatINR(item.price)}</p>
                </div>
              ))}
            </div>

            <div className="checkout-summary">
              <p>Total items: {cartTotals.totalItems}</p>
              <p>Payable amount: {formatINR(cartTotals.totalPrice)}</p>
            </div>

            <button className="checkout-confirm-btn" onClick={placeOrder} disabled={!address.trim()}>
              Place Order
            </button>
          </>
        )}

        {orderPlaced && (
          <div className="order-success">
            <p>Your order has been placed successfully.</p>
            <p>Delivery to: {address}</p>
            <button onClick={() => navigate('/store')}>Continue Shopping</button>
          </div>
        )}
      </section>
    </main>
  )
}

function AuthPage({ title, onSubmit, isRegister = false }) {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submitHandler = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (isRegister) {
        await onSubmit(formData)
      } else {
        await onSubmit({ email: formData.email, password: formData.password })
      }
      navigate('/store')
    } catch (submitError) {
      setError(submitError.response?.data?.message || 'Authentication failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-wrap">
      <section className="auth-card">
        <h2>{title}</h2>
        <form onSubmit={submitHandler} className="auth-form">
          {isRegister && (
            <input
              value={formData.name}
              onChange={(event) => setFormData((current) => ({ ...current, name: event.target.value }))}
              placeholder="Full name"
              required
            />
          )}
          <input
            type="email"
            value={formData.email}
            onChange={(event) => setFormData((current) => ({ ...current, email: event.target.value }))}
            placeholder="Email"
            required
          />
          <input
            type="password"
            value={formData.password}
            onChange={(event) => setFormData((current) => ({ ...current, password: event.target.value }))}
            placeholder="Password"
            required
          />
          {error && <p className="error-text">{error}</p>}
          <button type="submit" disabled={loading}>
            {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
          </button>
        </form>
      </section>
    </main>
  )
}

function AdminPage({ books, onCreate, onDelete, formatINR }) {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    genre: '',
    description: '',
    image: '',
    price: '',
    stock: '',
  })
  const [message, setMessage] = useState('')

  const submitHandler = async (event) => {
    event.preventDefault()
    setMessage('')

    try {
      await onCreate(formData)
      setFormData({
        title: '',
        author: '',
        genre: '',
        description: '',
        image: '',
        price: '',
        stock: '',
      })
      setMessage('Book added successfully.')
    } catch (error) {
      setMessage(error.response?.data?.message || 'Create failed.')
    }
  }

  return (
    <main className="admin-wrap">
      <section className="admin-card">
        <h2>Admin Product Management</h2>
        <form className="admin-form" onSubmit={submitHandler}>
          <input
            value={formData.title}
            onChange={(event) => setFormData((current) => ({ ...current, title: event.target.value }))}
            placeholder="Title"
            required
          />
          <input
            value={formData.author}
            onChange={(event) => setFormData((current) => ({ ...current, author: event.target.value }))}
            placeholder="Author"
            required
          />
          <input
            value={formData.genre}
            onChange={(event) => setFormData((current) => ({ ...current, genre: event.target.value }))}
            placeholder="Genre"
            required
          />
          <input
            value={formData.image}
            onChange={(event) => setFormData((current) => ({ ...current, image: event.target.value }))}
            placeholder="Image URL"
          />
          <input
            type="number"
            value={formData.price}
            onChange={(event) => setFormData((current) => ({ ...current, price: event.target.value }))}
            placeholder="Price"
            required
          />
          <input
            type="number"
            value={formData.stock}
            onChange={(event) => setFormData((current) => ({ ...current, stock: event.target.value }))}
            placeholder="Stock"
            required
          />
          <textarea
            value={formData.description}
            onChange={(event) =>
              setFormData((current) => ({ ...current, description: event.target.value }))
            }
            placeholder="Description"
            rows="3"
          />
          <button type="submit">Create Product</button>
        </form>
        {message && <p>{message}</p>}
      </section>

      <section className="admin-card">
        <h3>Current Catalog</h3>
        <div className="admin-list">
          {books.map((book) => (
            <div key={book._id} className="admin-row">
              <p>
                {book.title} - {formatINR(book.price)}
              </p>
              <button onClick={() => onDelete(book._id)}>Delete</button>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  )
}

export default App
