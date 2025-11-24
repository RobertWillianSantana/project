export const isValidQuantity = (quantity: number): boolean => {
  return quantity > 0 && Number.isInteger(quantity);
};

export const isValidPrice = (price: number): boolean => {
  return price > 0;
};

export const isValidOrderItems = (items: unknown[]): boolean => {
  if (!items || items.length === 0) {
    return false;
  }
  return true;
};
