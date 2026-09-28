import ImageHero from "../../images/hero.png";
import Vector1 from "../../images/Vector1.png";
import Vector2 from "../../images/Vector2.png";
import Image from "next/image";
import Link from "next/link";

export default function Hero({
  categoriesCount,
  productsCount,
}: {
  categoriesCount?: number;
  productsCount?: number;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-[#f2f0f1]">
      <div className="mx-auto grid min-h-[620px] max-w-[1440px] grid-cols-1 items-center px-4 pt-10 sm:px-6 sm:pt-12 lg:grid-cols-2 lg:px-10 lg:py-12">
        <div className="relative z-10 max-w-2xl">
          <h1 className="mb-5 font-integral text-[30px] font-bold leading-[0.98] sm:text-5xl lg:mb-8 lg:text-6xl">
            FIND CLOTHES THAT MATCHES YOUR STYLE
          </h1>
          <p className="mb-6 max-w-xl font-satoshi text-sm leading-6 text-black/60 sm:text-base lg:mb-8">
            Browse through our diverse range of meticulously crafted garments,
            designed to bring out your individuality and cater to your sense of
            style.
          </p>
          <Link
            href="/shop"
            className="mb-8 flex min-h-12 w-full max-w-[210px] items-center justify-center rounded-full bg-black px-6 text-sm font-medium text-white transition hover:bg-neutral-800 sm:mb-10"
          >
            Shop Now
          </Link>

         
        </div>

        <div className="relative -mx-4 mt-5 h-[260px] overflow-hidden sm:-mx-6 sm:h-[340px] lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:mt-0 lg:h-full lg:w-1/2">
          <Image
            className="h-full w-full object-contain object-right-bottom lg:object-cover lg:object-right"
            src={ImageHero}
            alt="Model wearing a dark casual outfit"
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
          />
          <Image
            className="absolute right-[8%] top-[12%] h-10 w-10 sm:h-14 sm:w-14 lg:right-[14%] lg:top-[14%] lg:h-auto lg:w-auto"
            src={Vector2}
            alt=""
            aria-hidden="true"
          />
          <Image
            className="absolute left-[8%] top-[14%] h-8 w-8 sm:h-10 sm:w-10 lg:left-[15%] lg:top-[45%] lg:h-auto lg:w-auto"
            src={Vector1}
            alt=""
            aria-hidden="true"
          />
        </div>
      </div>
    </section>
  );
}
