import { Link } from 'react-router-dom';
import { Mountain, ArrowLeft, Clock } from 'lucide-react';
import { Button } from '../components/ui/Button';

export interface ComingSoonPageProps {
  title: string;
  phase: string;
  description: string;
}

export function ComingSoonPage({ title, phase, description }: ComingSoonPageProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 text-center">
      <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-200 text-blue-600 flex items-center justify-center mx-auto mb-6 shadow-xs">
        <Clock className="w-8 h-8" />
      </div>
      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-700 border border-teal-200/80 mb-3">
        {phase}
      </span>
      <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
        {title}
      </h1>
      <p className="text-base text-slate-600 max-w-xl mx-auto mb-8 leading-relaxed">
        {description}
      </p>
      <div className="flex justify-center gap-4">
        <Link to="/explore">
          <Button variant="primary">
            Explore 29 Destinations
          </Button>
        </Link>
        <Link to="/">
          <Button variant="outline">
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
