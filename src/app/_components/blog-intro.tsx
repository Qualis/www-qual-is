type Props = {
  heading: string;
  description: string;
  children: React.ReactNode;
};

export function BlogIntro({ heading, description, children }: Props) {
  return (
    <section className="pt-20 pb-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-primary dark:text-primary-dark mb-6">
            {heading}
          </h1>
          <p className="text-xl text-accent-3 dark:text-accent-1 leading-relaxed max-w-4xl mx-auto">
            {description}
          </p>
          {children}
        </div>
      </div>
    </section>
  );
}
