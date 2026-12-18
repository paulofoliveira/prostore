import { hashSync } from 'bcrypt-ts';

const sampleData = {
  users: [
    {
      name: "John",
      email: "admin@example.com",
      password: hashSync('123456', 10),
      role: 'admin'
    },
    {
      name: "Jane",
      email: "user@example.com",
      password: hashSync('123456', 10),
      role: 'user'
    }
  ],
  products: [
    {
      name: 'Polo Sporting Stretch Shirt',
      slug: 'polo-sporting-stretch-shirt',
      category: "Men's Dress Shirts",
      description: 'Classic Polo style with modern comfort',
      images: [
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMh4nDJEdkBdMirqOA0CxjtcfF5D1uh3kLlvYm7',
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhwjZ5KNDoI5pMHzZYtREV6rWDkSbdvxfj1iKq',
      ],
      price: 59.99,
      brand: 'Polo',
      rating: 4.5,
      numReviews: 10,
      stock: 5,
      isFeatured: false,
      banner: null,
    },
    {
      name: 'Brooks Brothers Long Sleeved Shirt',
      slug: 'brooks-brothers-long-sleeved-shirt',
      category: "Men's Dress Shirts",
      description: 'Timeless style and premium comfort',
      images: [
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMh47WBBIkBdMirqOA0CxjtcfF5D1uh3kLlvYm7',
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMh2doN0yaxrQfVPiDIsOLXFWw1CJhcZe3YGgKy',
      ],
      price: 85.9,
      brand: 'Brooks Brothers',
      rating: 4.2,
      numReviews: 8,
      stock: 10,
      isFeatured: true,
      banner: 'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhk9lNQVCg8J5qXmi1ys3Z9pHIMtUEFuWY7exj',
    },
    {
      name: 'Tommy Hilfiger Classic Fit Dress Shirt',
      slug: 'tommy-hilfiger-classic-fit-dress-shirt',
      category: "Men's Dress Shirts",
      description: 'A perfect blend of sophistication and comfort',
      images: [
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhYsLUmpGM8RHNZJr97dmXGyQPVKkuEWpC5LFI',
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhdoNsfgY64DhPrwMLnTGU51AeOz2c7mFBXvI8',
      ],
      price: 99.95,
      brand: 'Tommy Hilfiger',
      rating: 4.9,
      numReviews: 3,
      stock: 0,
      isFeatured: false,
      banner: null,
    },
    {
      name: 'Calvin Klein Slim Fit Stretch Shirt',
      slug: 'calvin-klein-slim-fit-stretch-shirt',
      category: "Men's Dress Shirts",
      description: 'Streamlined design with flexible stretch fabric',
      images: [
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhDLhhxEwoiOa2Vr5yuhdQHAp6kctWvswYMbUq',
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhIniu21J2Nl6gu1QKmzrJndkFEaepVP79B8Zj',
      ],
      price: 39.95,
      brand: 'Calvin Klein',
      rating: 3.6,
      numReviews: 5,
      stock: 10,
      isFeatured: true,
      banner: 'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhH1RxBsgNrMI6btF75Bx1EimZ9TVakCWfspJd',
    },
    {
      name: 'Polo Ralph Lauren Oxford Shirt',
      slug: 'polo-ralph-lauren-oxford-shirt',
      category: "Men's Dress Shirts",
      description: 'Iconic Polo design with refined oxford fabric',
      images: [
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhkc4vfpCg8J5qXmi1ys3Z9pHIMtUEFuWY7exj',
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhxMxGYYFEvdCtHgIbF7rMVxq3sZ5leGfhL68N',
      ],
      price: 79.99,
      brand: 'Polo',
      rating: 4.7,
      numReviews: 18,
      stock: 6,
      isFeatured: false,
      banner: null,
    },
    {
      name: 'Polo Classic Pink Hoodie',
      slug: 'polo-classic-pink-hoodie',
      category: "Men's Sweatshirts",
      description: 'Soft, stylish, and perfect for laid-back days',
      images: [
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhF82iUqRwQm0pKxXoeTu2tBdZzasfjM1NIJkL',
        'https://yymfh1p2hs.ufs.sh/f/G2KEj07ZbyMhYDK2z8GM8RHNZJr97dmXGyQPVKkuEWpC5LFI',
      ],
      price: 99.99,
      brand: 'Polo',
      rating: 4.6,
      numReviews: 12,
      stock: 8,
      isFeatured: false,
      banner: null,
    },
  ],
};

export default sampleData;
