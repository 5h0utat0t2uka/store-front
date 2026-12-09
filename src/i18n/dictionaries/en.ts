import type ja from "./ja";

export default {
  meta: {
    description: "This is a headless Shopify storefront built with Hydrogen and Next.js.",
  },
  menu: {
    button: "Menu",
    label: {
      open: "Open menu",
      close: "Close menu",
    },
    navigation: {
      home: "Home",
      products: "Products",
      features: "Features",
      collections: "Categories",
      blog: "Blog",
      contact: "Contact",
    },
  },
  cookie: {
    settings: "Cookie Settings",
    analytics: "Analytics",
    preferences: "Personalization",
    marketing: "Marketing",
  },
  common: {
    form: {
      email: "Email",
      consentRequired: "Please agree to the Privacy Policy.",
    },
    pagination: {
      prev: "Previous Page",
      next: "Next Page",
      first: "First Page",
    },
  },
  page: {
    "/": {
      title: "Home",
    },
    "/about": {
      title: "About Us",
    },
    "/features": {
      title: "Features",
    },
    "/products": {
      title: "All Products",
    },
    "/collections": {
      title: "Categories",
    },
    "/search": {
      title: "Search",
    },
    "/cart": {
      title: "Cart",
      subtitle: "Taxes and shipping calculated at checkout.",
      loading: "Loading your cart…",
      empty: "Your cart is empty.",
      error: "We couldn’t load your cart.",
    },
    "/contact": {
      title: "Contact",
      subtitle: "We will respond to your inquiry within 3 business days after confirming the content of your inquiry.",
    },
  },
  policies: {
    cookie: "Cookie Policy",
    privacy: "Privacy Policy",
    refund: "Return and Refund Policy",
    shipping: "Shipping Policy",
    terms: "Terms of Service",
    legal: "Legal Notice",
    contact: "Contact Information",
  },
} satisfies typeof ja;
