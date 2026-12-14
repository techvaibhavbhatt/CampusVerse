const companies = ["Google", "Microsoft", "Amazon", "Meta", "Flipkart", "Razorpay", "Adobe", "Oracle"];

export default function Companies() {
  return (
    <section className="py-8 border-y border-black/5 dark:border-white/10">
      <div className="max-w-6xl mx-auto px-6 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 text-sm font-semibold text-black/30 dark:text-white/30 tracking-wide">
        {companies.map((c) => <span key={c}>{c}</span>)}
      </div>
    </section>
  );
}
