import type ja from "./ja";

export default {
  meta: {
    description: "This is a headless Shopify storefront built with Hydrogen and Next.js.",
  },
  menu: {
    navigation: {
      home: "Home",
      products: "Products",
      features: "Features",
      collections: "Categories",
      about: "About",
      contact: "Contact",
    },
  },
  cookie: {
    settings: "Settings",
    analytics: "Analytics",
    preferences: "Personalization",
    marketing: "Marketing",
    sale_of_data: "Sale or sharing of personal data",
    // saleDescription:
    //   "Allow the sale or sharing of personal data with Shopify and advertising partners for ads based on activity across stores and sites.",
    // gpc: "Global Privacy Control (GPC) is enabled in your browser, so you cannot allow the sale or sharing of personal data.",
  },
  common: {
    // form: {
    //   email: "Email",
    //   consentRequired: "Please agree to the Privacy Policy.",
    // },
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
    "/newsletter/confirm": {
      title: "Confirm your newsletter subscription",
    },
    "/contact": {
      title: "Contact",
      // subtitle: "We will respond to your inquiry within 3 business days after confirming the content of your inquiry.",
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
