import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { totalCartItems, totalCartPrice } from "./cartSlice";
import { formatCurrency } from "../../utils/helpers";

function CartOverview() {
  const totalPizzas = useSelector(totalCartItems);
  const totalPrice = useSelector(totalCartPrice);

  if (!totalPizzas) return null;

  return (
    <div className='flex items-center justify-between bg-stone-800 px-4 py-4 text-sm uppercase text-stone-100 sm:px-6 sm:text-base'>
      <p className='space-x-4 font-semibold text-stone-200 sm:space-x-6'>
        <span>{totalPizzas} pizzas</span>
        <span>{formatCurrency(totalPrice)}</span>
      </p>
      <Link to='/cart'>Open cart &rarr;</Link>
    </div>
  );
}

export default CartOverview;
