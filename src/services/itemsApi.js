// src/services/itemsApi.js
const API_URL = "http://localhost:5000";

/**
 * Fetch all fruits and vegetables from backend
 * and return a single array of items in frontend-ready format
 */
export const getAllItems = async () => {
  try {
    // Fetch fruits and vegetables in parallel
    const [fruitsRes, vegRes] = await Promise.all([
      fetch(`${API_URL}/fruits`),
      fetch(`${API_URL}/vegetables`)
    ]);

    const fruits = await fruitsRes.json();
    const vegetables = await vegRes.json();

    // Merge both arrays
    return [...fruits, ...vegetables];
  } catch (error) {
    console.error("Error fetching items:", error);
    return [];
  }
};

/**
 * Add a new fruit or vegetable
 * type should be either 'fruits' or 'veg'
 * item object: { name, quantity, srcpath }
 */
export const addItem = async (item, type) => {
  try {
    if (!['fruits', 'veg'].includes(type)) {
      throw new Error("Type must be 'fruits' or 'veg'");
    }

    const response = await fetch(`${API_URL}/${type}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(item),
    });

    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Error adding item:", error);
    return null;
  }
};