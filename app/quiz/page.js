import QuizExperience from '@/components/quiz/QuizExperience';

export const metadata = {
  alternates: { canonical: '/quiz' },
  title: 'Find Your Match',
  description:
    'Two quick questions to find the Baesafe condom that fits your vibe — ultra-thin, flavoured, textured or longer-lasting.',
};

export default async function QuizPage({ searchParams }) {
  const { a } = await searchParams;
  return <QuizExperience initialAnswer={typeof a === 'string' ? a : undefined} />;
}
