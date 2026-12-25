import { useState } from "react";

export default function PracticeCounter() {
  const [count, setCount] = useState(0);

  function addOne() {
    setCount(previousCount => previousCount + 1);
  }

  function subtractOne() {
    setCount(previousCount => {
      if (previousCount === 0) {
        return 0;
      }
      return previousCount - 1;
    });
  }

  function resetCount() {
    setCount(0);
  }

  return (
    <div>
      <p>Practice count: {count}</p>

      <button type="button" onClick={addOne}>
        +1
      </button>

      <button type="button" onClick={subtractOne}>
        -1
      </button>

      <button type="button" onClick={resetCount}>
        Reset
      </button>
    </div>
  );
}