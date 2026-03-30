import { useDispatch, useSelector } from "react-redux";
import Button from "../../ui/Button";
import LinkButton from "../../ui/LinkButton";
import CartItem from "./CartItem";
import { getUsername } from "../user/userSlice";
import { clearCart, selectCart } from "./cartSlice";
import EmptyCart from "./EmptyCart";
function Cart() {
  const username = useSelector(getUsername);
  const cart = useSelector(selectCart);

  const dispatch = useDispatch();

  if (cart.length === 0) return <EmptyCart />;

  function handleClearCart() {
    dispatch(clearCart());
  }

  return (
    <div className='px-4 py-2'>
      <LinkButton to='/menu'>&larr; Back to menu</LinkButton>

      <h2 className='mt-8 text-xl font-semibold'>Your cart, {username}</h2>

      <ul className='mt-3 divide-y divide-stone-200 border-b'>
        {cart.map((item) => (
          <CartItem key={item.pizzaId} item={item} />
        ))}
      </ul>

      <div className='mt-6 space-x-2'>
        <Button to='/order/new' type='primary'>
          Order pizzas
        </Button>

        <Button type='secondary' onClick={handleClearCart}>
          Clear cart
        </Button>
      </div>
    </div>
  );
}

export default Cart;
