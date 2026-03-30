import { formatCurrency } from "../../utils/helpers";
import Button from "../../ui/Button";
import { useDispatch, useSelector } from "react-redux";
import { addToCart, getCartQuantityById } from "../cart/cartSlice";
import DeleteItem from "../cart/DeleteItem";
import UpdateItemQuantity from "../cart/UpdateItemQuantity";

function MenuItem({ pizza }) {
  const { id, name, unitPrice, ingredients, soldOut, imageUrl } = pizza;

  const dispatch = useDispatch();
  const currentCartItem = useSelector(getCartQuantityById(id));
  const isInCart = currentCartItem > 0;

  function handleAddToCart() {
    const cartItem = {
      pizzaId: id,
      name,
      quantity: 1,
      unitPrice,
      totalPrice: unitPrice * 1,
    };
    dispatch(addToCart(cartItem));
  }

  return (
    <li className='flex gap-4 py-2' key={id}>
      <img
        src={imageUrl}
        alt={name}
        className={`h-24 ${soldOut ? "opacity-40" : ""}`}
      />
      <div className='flex grow flex-col pt-1'>
        <p className='font-semibold'>{name}</p>
        <p className='text-sm capitalize italic text-slate-500'>
          {ingredients.join(", ")}
        </p>
        <div className='mt-auto flex items-center justify-between text-sm font-semibold'>
          {!soldOut ? (
            <p>{formatCurrency(unitPrice)}</p>
          ) : (
            <p className='font-medium uppercase text-slate-400'>Sold out</p>
          )}

          {isInCart && (
            <div className='flex items-center justify-between gap-2'>
              <UpdateItemQuantity
                pizzaId={id}
                currentQuantity={currentCartItem}
              />

              <DeleteItem pizzaId={id} />
            </div>
          )}

          {!soldOut && !isInCart && (
            <Button type='small' onClick={handleAddToCart}>
              add to cart
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}

export default MenuItem;
