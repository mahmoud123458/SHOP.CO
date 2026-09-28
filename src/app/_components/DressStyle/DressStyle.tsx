import Image from "next/image";
import Link from "next/link";



import CasualImg from "../../images/dress-casual.png";
import FormalImg from "../../images/dress-formal.png";
import PartyImg from "../../images/dress-party.png";
import GymImg from "../../images/dress-gym.png";

const styles = [
  {
    name: "Casual",
    href: "/shop?style=casual",
    image: CasualImg,
    className: "sm:col-span-2",
  },
  {
    name: "Formal",
    href: "/shop?style=formal",
    image: FormalImg,
    className: "sm:col-span-3",
  },
  {
    name: "Party",
    href: "/shop?style=party",
    image: PartyImg,
    className: "sm:col-span-3",
  },
  {
    name: "Gym",
    href: "/shop?style=gym",
    image: GymImg,
    className: "sm:col-span-2",
  },
];

export default function DressStyle() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-[28px] bg-[#f2f0f1] p-5 sm:p-8">
        <h2 className="text-center font-integral text-3xl font-bold tracking-tight sm:text-4xl">
          BROWSE BY DRESS STYLE
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-5">
          {styles.map((style) => (
            <Link
              key={style.name}
              href={style.href}
              className={`group relative h-52 overflow-hidden rounded-2xl bg-white sm:h-64 ${style.className}`}
            >
              <Image
                src={style.image}
                alt={`${style.name} outfits`}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
                sizes="(min-width: 640px) 40vw, 100vw"
              />
              <span className="absolute left-6 top-5 font-satoshi text-xl font-semibold sm:text-2xl">
                {style.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
