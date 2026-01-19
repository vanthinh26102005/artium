import Image from 'next/image'
import Link from 'next/link'

export const EditorialDiscoverBanner = () => {
  return (
    <div className="mx-auto flex h-[285px] max-w-[1506px] flex-col overflow-hidden rounded-2xl bg-slate-50 sm:flex-row">
      {/* text content */}
      <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center sm:px-10 lg:px-12 lg:items-start lg:text-left">
        <h3 className="text-2xl font-semibold text-slate-900">
          Discover art tailored to your taste
        </h3>
        <p className="max-w-md text-sm text-slate-600">
          Browse curated works from emerging and established creators. Save what
          you love and build a collection that feels personal.
        </p>
        <Link
          href="/discover"
          className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          Browse
        </Link>
      </div>

      {/* image */}
      <div className="relative flex-1 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1465311440653-ba9b1d9b0f66?auto=format&fit=crop&w=1600&q=80"
          alt="Colorful artwork"
          fill
          sizes="(max-width: 640px) 100vw, 850px"
          className="object-cover"
        />
      </div>
    </div>
  )
}
