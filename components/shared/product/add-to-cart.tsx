'use client';

import { Button } from "@/components/ui/button";
import { useToastManager } from "@/components/ui/toast";
import { addItemToCart, removeItemFromCart } from "@/lib/actions/cart.actions";
import { Cart, CartItem } from "@/types";
import { Loader, Minus, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";

const AddToCart = ({ cart, item }: { cart?: Cart, item: CartItem }) => {

    const router = useRouter();
    const { add } = useToastManager();

    const [isPending, startTransition] = useTransition();

    const handleRemoveFromCart = async () => {

        startTransition(async () => {

            const response = await removeItemFromCart(item.productId);

            add({
                description: response.message,
                type: response.success ? "success" : "error"
            });

        });

    };

    const handleAddToCart = async () => {

        startTransition(async () => {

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

        });

    };

    const existItem = cart?.items?.find((cartItem) => cartItem.productId === item.productId);

    return existItem ? (
        <div>
            <Button type="button" variant="outline" onClick={handleRemoveFromCart}>

                {isPending ? (<Loader className="w-4 h-4 animated-spin" />) : (<Minus className="h-4 w-4" />)}
            </Button>
            <span className="px-2">{existItem.quantity}</span>
            <Button type="button" variant="outline" onClick={handleAddToCart}>
                {isPending ? (<Loader className="w-4 h-4 animated-spin" />) : (<Plus className="h-4 w-4" />)}
            </Button>
        </div>
    )
        : (
            <Button className="w-full" type="button" onClick={handleAddToCart}>                {isPending ? (<Loader className="w-4 h-4 animated-spin" />) : (<Plus className="h-4 w-4" />)} Add To Cart</Button >
        );
}

export default AddToCart;
