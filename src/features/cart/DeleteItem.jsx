import { useDispatch } from "react-redux";
import Button from "../../ui/Button";
import { deleteFromCart } from "./cartSlice";

function DeleteItem({ pizzaId }) {
  const dispatch = useDispatch();

  function handleDelete() {
    dispatch(deleteFromCart(pizzaId));
  }

  return (
    <Button type='small' onClick={handleDelete}>
      delete
    </Button>
  );
}

export default DeleteItem;
