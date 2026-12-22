
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("default");
  const [page, setPage] = useState("home");
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetch("https://fakestoreapi.com/products")
      .then((res) => {
        if (!res.ok) throw new Error("Unable to load products");
        return res.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Products load aagala. Please try again.");
        setLoading(false);
      });

    const savedCart = localStorage.getItem("myCart");
    if (savedCart) setCart(JSON.parse(savedCart));
  }, []);

  useEffect(() => {
    localStorage.setItem("myCart", JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product) => {
    setCart((oldCart) => {
      const exists = oldCart.find((item) => item.id === product.id);
      if (exists) {
        return oldCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...oldCart, { ...product, quantity: 1 }];
    });
    alert("Product added to cart!");
  };

  const changeQuantity = (id, amount) => {
    setCart((oldCart) =>
      oldCart
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + amount }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCart((oldCart) => oldCart.filter((item) => item.id !== id));
  };

  const filteredProducts = products
    .filter((p) => p.title.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => category === "all" || p.category === category)
    .sort((a, b) => {
      if (sort === "low") return a.price - b.price;
      if (sort === "high") return b.price - a.price;
      return 0;
    });

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <div>
      <nav className="navbar">
        <h2 onClick={() => setPage("home")}>ShopEase</h2>
        <div>
          <button onClick={() => setPage("home")}>Home</button>
          <button onClick={() => setPage("cart")}>
            Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </button>
        </div>
      </nav>

      {page === "home" && (
        <>
          <section className="hero">
            <h1>Discover Your Style</h1>
            <p>Find amazing products at amazing prices.</p>
            <button onClick={() =>
              document.getElementById("products").scrollIntoView()
            }>
              Shop Now
            </button>
          </section>

          <main id="products" className="container">
            <h1>Our Products</h1>

            <div className="filters">
              <input
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="all">All Categories</option>
                {[...new Set(products.map((p) => p.category))].map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="default">Sort By</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>

            {loading && <h2>Loading products...</h2>}
            {error && <p className="error">{error}</p>}

            <div className="products">
              {filteredProducts.map((product) => (
                <div className="card" key={product.id}>
                  <img src={product.image} alt={product.title} />
                  <h3>{product.title}</h3>
                  <p className="price">${product.price}</p>
                  <p>⭐ {product.rating?.rate} ({product.rating?.count} reviews)</p>
                  <button onClick={() => {
                    setSelected(product);
                    setPage("details");
                  }}>View Details</button>
                  <button onClick={() => addToCart(product)}>Add to Cart</button>
                </div>
              ))}
            </div>

            {!loading && filteredProducts.length === 0 && !error &&
              <p>No products found.</p>}
          </main>
        </>
      )}

      {page === "details" && selected && (
        <main className="container details">
          <button onClick={() => setPage("home")}>← Back</button>
          <img src={selected.image} alt={selected.title} />
          <h2>{selected.title}</h2>
          <h2 className="price">${selected.price}</h2>
          <p>{selected.description}</p>
          <p>Category: {selected.category}</p>
          <p>⭐ {selected.rating?.rate}</p>
          <button onClick={() => addToCart(selected)}>Add to Cart</button>
        </main>
      )}

      {page === "cart" && (
        <main className="container">
          <h1>Shopping Cart</h1>
          {cart.length === 0 ? <p>Your cart is empty.</p> :
            <>
              {cart.map((item) => (
                <div className="cart-item" key={item.id}>
                  <img src={item.image} alt={item.title} />
                  <div>
                    <h3>{item.title}</h3>
                    <p>${item.price}</p>
                    <button onClick={() => changeQuantity(item.id, -1)}>−</button>
                    <span> {item.quantity} </span>
                    <button onClick={() => changeQuantity(item.id, 1)}>+</button>
                    <button onClick={() => removeItem(item.id)}>Remove</button>
                  </div>
                </div>
              ))}
              <h2>Total: ${total.toFixed(2)}</h2>
              <button onClick={() => {
                alert("Order placed successfully!");
                setCart([]);
                setPage("home");
              }}>Place Order</button>
            </>
          }
        </main>
      )}

      <footer>© 2026 ShopEase | E-Commerce Storefront</footer>
    </div>
  );
}

export default App;
