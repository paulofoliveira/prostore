'use client';

import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import { addItemToCart } from "@/lib/actions/cart.actions";
import { CartItem } from "@/types";
import { useRouter } from "next/navigation";

const AddToCart = ({ item }: { item: CartItem }) => {

    const router = useRouter();
    const { add } = useToastManager();

    const handleAddToCart = async () => {

        const response = await addItemToCart(item);

        if (!response.success) {
            add({
                description: response.message,
                type: "error"
            });
        }
        else {

            add({
                title: 'Add to Cart',
                description: `${item.name} added to cart`,
                type: "success",
                actionProps: {
                    children: "Go To Cart",
                    onClick: () => router.push("/cart"),
                },
            });
        }

    };

    return (
        <Button className="w-full" type="button" onClick={handleAddToCart}>Add To Cart</Button>
    );
}

export default AddToCart
    ;
