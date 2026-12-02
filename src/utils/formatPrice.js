const wholeRupees = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const withPaise = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatPrice = (price) => {
    const value = Number(price) || 0;
    return (Math.round(value * 100) % 100 === 0 ? wholeRupees : withPaise).format(value);
};
