import { useState } from "react";
import { useNavigate } from "react-router-dom";

function SearchOrder() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  function handleSubmit(e) {
    e.preventDefault();
    if (!query) return;
    navigate(`/order/${query}`);
    setQuery("");
  }

  return (
    <div>
      <form onSubmit={handleSubmit}>
        <input
          placeholder='Search your order number'
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className='w-[85px] rounded-full bg-yellow-100 px-4 py-2 text-sm transition-all duration-300 placeholder:text-stone-400 focus:w-[190px] focus:outline-none focus:ring-yellow-500 focus:ring-opacity-50 sm:w-60 sm:focus:w-80 sm:focus:text-center'
        />
      </form>
    </div>
  );
}

export default SearchOrder;
