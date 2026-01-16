import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const products = [
    {
      name: '原子習慣',
      description: '每天都進步1%，一年後，你會進步37倍；每天都退步1%，一年後，你會弱化到趨近於0！',
      price: 330,
      stock: 100,
      category: '書籍',
      imageUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '被討厭的勇氣',
      description: '所謂的自由，就是被別人討厭。有人討厭你，正是你行使自由、依照自己的生活方針過日子的標記。',
      price: 300,
      stock: 50,
      category: '書籍',
      imageUrl: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '極簡主義鋼筆',
      description: '德國工藝，滑順好寫，商務人士首選。',
      price: 1200,
      stock: 20,
      category: '文具',
      imageUrl: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '復古皮革筆記本',
      description: '手工製作，採用頂級義大利牛皮，紀錄生活點滴。',
      price: 850,
      stock: 30,
      category: '文具',
      imageUrl: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: 'Sony WH-1000XM5 降噪耳機',
      description: '業界領先的降噪技術，給您最純粹的音樂體驗。',
      price: 9900,
      stock: 10,
      category: '3C',
      imageUrl: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: 'Logitech MX Master 3S',
      description: '人體工學設計，安靜點擊，提升工作效率的神器。',
      price: 3290,
      stock: 15,
      category: '3C',
      imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '解憂雜貨店',
      description: '如果有一個地方，可以解決你所有的煩惱……',
      price: 350,
      stock: 80,
      category: '書籍',
      imageUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '多功能桌面收納盒',
      description: '告別桌面雜亂，讓工作環境井井有條。',
      price: 499,
      stock: 45,
      category: '生活',
      imageUrl: 'https://images.unsplash.com/photo-1591123120675-6f7f4a542b72?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: 'Kindle Paperwhite',
      description: '輕薄防水，隨時隨地享受閱讀樂趣。',
      price: 4500,
      stock: 25,
      category: '3C',
      imageUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&q=80&w=600'
    },
    {
      name: '日本進口水彩組',
      description: '色彩鮮豔飽和，專業畫家推薦。',
      price: 1580,
      stock: 12,
      category: '文具',
      imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=600'
    }
  ]

  const banners = [
    {
      title: '閱讀，遇見更好的自己',
      subtitle: '全館書籍 79 折起，滿額再送限量好禮',
      imageUrl: 'https://images.unsplash.com/photo-1507842217121-9e9f1479fb48?auto=format&fit=crop&q=80&w=1200',
      order: 1
    },
    {
      title: '揮灑創意，彩繪生活',
      subtitle: '精選美術用品，讓靈感自由流動',
      imageUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80&w=1200',
      order: 2
    },
    {
      title: '數位生活，智慧升級',
      subtitle: '最新 3C 周邊，提升你的工作效率',
      imageUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&q=80&w=1200',
      order: 3
    }
  ];

  const categories = [
    { name: '書籍', imageUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&q=80&w=200', order: 1 },
    { name: '文具', imageUrl: 'https://images.unsplash.com/photo-1585336261022-680e295ce3fe?auto=format&fit=crop&q=80&w=200', order: 2 },
    { name: '3C', imageUrl: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&q=80&w=200', order: 3 },
    { name: '生活', imageUrl: 'https://images.unsplash.com/photo-1532153955177-f59af40d6472?auto=format&fit=crop&q=80&w=200', order: 4 },
    { name: '漫畫', imageUrl: 'https://images.unsplash.com/photo-1612036782180-6f0b6cd846fe?auto=format&fit=crop&q=80&w=200', order: 5 },
    { name: '雜誌', imageUrl: 'https://images.unsplash.com/photo-1555449372-5e60d3d5f992?auto=format&fit=crop&q=80&w=200', order: 6 },
  ];

  console.log('Start seeding...')
  
  for (const b of banners) {
    await prisma.banner.create({ data: b });
  }
  console.log('Seeded Banners')

  for (const c of categories) {
    await prisma.category.create({ data: c });
  }
  console.log('Seeded Categories')

  for (const p of products) {
    const product = await prisma.product.create({
      data: p,
    })
    console.log(`Created product with id: ${product.id}`)
  }
  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
