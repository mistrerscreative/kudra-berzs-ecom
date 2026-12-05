export const StorySection = () => {
  return (
    <section className="bg-stone-50 px-6 py-24">
      <div className="mx-auto max-w-3xl">
        <h2 className="mb-10 text-center text-3xl font-bold text-stone-900 sm:text-4xl">
          Built With Craftsmanship{' '}
          <span className="text-amber-700">Since 2023</span>
        </h2>

        <div className="space-y-6 text-lg leading-relaxed text-stone-600">
          <p>
            We started in 2023 with a simple idea — to make custom wooden chests
            accessible to everyone.
          </p>
          <p>
            Instead of forcing customers to choose from limited catalog models, we
            created a simple builder that allows you to design a chest exactly the
            way you want it.
          </p>
          <p>
            Every piece is handcrafted by skilled woodworkers using carefully
            selected materials. From selecting the wood to the final finish, each
            chest is made with attention to detail and durability.
          </p>
          <p className="text-xl font-semibold text-stone-800">
            Our goal is simple:
          </p>
          <p className="text-xl italic text-amber-700">
            Create timeless wooden pieces that feel personal and last for years.
          </p>
        </div>
      </div>
    </section>
  )
}
