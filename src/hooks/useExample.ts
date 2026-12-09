import { useState } from "react";

export function useExample(initialValue = "") {
	const [value, setValue] = useState(initialValue);
	return { value, setValue };
}
