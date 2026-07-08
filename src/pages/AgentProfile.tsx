import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Phone, MessageCircle, Mail, BadgeCheck, MapPin, Languages, Award, Briefcase, Star } from 'lucide-react';
import { fetchAgent, fetchAgentProperties, fetchAgentReviews, submitReview } from '../lib/data';
import type { Profile, Property, Review } from '../lib/types';
import { useAuth } from '../lib/auth';
import { Stars } from '../components/Stars';
import PropertyCard from '../components/PropertyCard';
import Reveal from '../components/Reveal';

export default function AgentProfile() {
  const { id } = useParams();
  const { profile } = useAuth();
  const [agent, setAgent] = useState<Profile | null>(null);
  const [listings, setListings] = useState<Property[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [reviewState, setReviewState] = useState<{ done: boolean; error: string | null }>({ done: false, error: null });

  useEffect(() => {
    setLoading(true);
    (async () => {
      const a = await fetchAgent(id!);
      setAgent(a);
      if (a) {
        setListings(await fetchAgentProperties(a.id));
        setReviews(await fetchAgentReviews(a.id));
      }
      setLoading(false);
    })();
    window.scrollTo(0, 0);
  }, [id]);

  const submitReviewForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    const { error } = await submitReview({
      agent_id: id!,
      user_id: profile.id,
      user_name: profile.name,
      rating: reviewForm.rating,
      comment: reviewForm.comment,
    });
    if (error) setReviewState({ done: false, error });
    else {
      setReviewState({ done: true, error: null });
      setReviews(await fetchAgentReviews(id!));
    }
  };

  if (loading) return <div className="pt-32 text-center text-coolgray">Loading...</div>;
  if (!agent) return (
    <div className="container-x py-32 text-center">
      <h2 className="font-serif text-2xl text-navy-700">Agent not found</h2>
      <Link to="/agents" className="btn-gold mt-4 inline-flex">Back to Agents</Link>
    </div>
  );

  const avgRating = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : agent.rating ?? 0;

  return (
    <div className="bg-ivory pt-16 lg:pt-20">
      {/* Hero */}
      <section className="relative h-72 overflow-hidden">
        <img src={agent.avatar_url} alt="" className="absolute inset-0 h-full w-full scale-110 object-cover blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-800/80 to-navy-700/60" />
        <div className="container-x relative flex h-full items-end pb-8">
          <div className="flex items-end gap-5">
            <img src={agent.avatar_url} alt={agent.name} className="h-28 w-28 rounded-full object-cover ring-4 ring-white sm:h-32 sm:w-32" />
            <div className="text-white">
              <div className="flex items-center gap-2">
                <h1 className="font-serif text-3xl font-bold sm:text-4xl">{agent.name}</h1>
                {agent.verified && <BadgeCheck className="text-gold-400" />}
              </div>
              <p className="text-gold-400">{agent.specialization}</p>
              <p className="mt-1 flex items-center gap-1 text-sm text-white/80"><MapPin size={14} /> {agent.city}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-navy-100 bg-white py-6">
        <div className="container-x grid grid-cols-2 gap-4 sm:grid-cols-4">
          {[
            { icon: Briefcase, label: 'Properties Sold', value: agent.properties_sold },
            { icon: Award, label: 'Active Listings', value: listings.length },
            { icon: Star, label: 'Years Experience', value: agent.years_experience },
            { icon: Star, label: 'Rating', value: `${avgRating.toFixed(1)} (${reviews.length})` },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <s.icon className="mx-auto text-gold-500" size={22} />
              <p className="mt-1 text-xl font-bold text-navy-700">{s.value}</p>
              <p className="text-xs uppercase tracking-wide text-coolgray">{s.label}</p>
            </div>
          ))}
        </div>
        <div className="container-x mt-5 flex flex-wrap justify-center gap-3">
          <a href={`tel:${agent.phone}`} className="btn-gold !py-2 text-xs"><Phone size={14} /> Call</a>
          <a href={`https://wa.me/${(agent.phone || '').replace(/[^0-9]/g, '')}`} className="btn-outline !py-2 text-xs"><MessageCircle size={14} /> WhatsApp</a>
          <a href={`mailto:${agent.email}`} className="btn-navy !py-2 text-xs"><Mail size={14} /> Email</a>
        </div>
      </section>

      <section className="container-x grid gap-8 py-10 lg:grid-cols-[60%_40%]">
        <div className="space-y-8">
          <div>
            <h2 className="font-serif text-2xl text-navy-700">About {agent.name.split(' ')[0]}</h2>
            <p className="mt-3 leading-relaxed text-coolgray">{agent.bio}</p>
            {agent.languages && agent.languages.length > 0 && (
              <p className="mt-3 flex items-center gap-2 text-sm text-charcoal">
                <Languages size={16} className="text-gold-500" /> Speaks: {agent.languages.join(', ')}
              </p>
            )}
          </div>

          <div>
            <h2 className="font-serif text-2xl text-navy-700">Active Listings ({listings.length})</h2>
            {listings.length === 0 ? (
              <p className="mt-4 text-coolgray">No active listings at the moment. Check back soon.</p>
            ) : (
              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                {listings.map((p, i) => <Reveal key={p.id} delay={i * 80}><PropertyCard property={p} /></Reveal>)}
              </div>
            )}
          </div>
        </div>

        {/* Reviews sidebar */}
        <div className="space-y-6">
          <div className="rounded-xl bg-white p-6 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl text-navy-700">Reviews</h3>
              <div className="flex items-center gap-1">
                <Stars rating={avgRating} size={14} />
                <span className="text-sm text-coolgray">{avgRating.toFixed(1)}</span>
              </div>
            </div>
            <div className="mt-4 space-y-4">
              {reviews.length === 0 && <p className="text-sm text-coolgray">No reviews yet. Be the first to share your experience.</p>}
              {reviews.map((r) => (
                <div key={r.id} className="border-t border-navy-100 pt-4 first:border-0 first:pt-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-navy-700">{r.user_name}</p>
                    <Stars rating={r.rating} size={12} />
                  </div>
                  {r.comment && <p className="mt-1 text-sm text-coolgray">{r.comment}</p>}
                </div>
              ))}
            </div>
          </div>

          {profile && (
            <form onSubmit={submitReviewForm} className="rounded-xl bg-white p-6 shadow-card">
              <h3 className="font-serif text-xl text-navy-700">Leave a Review</h3>
              {reviewState.done ? (
                <p className="mt-3 text-sm text-gold-600">Thank you! Your review has been submitted.</p>
              ) : (
                <>
                  <div className="mt-4 space-y-3">
                    <div>
                      <span className="label">Rating</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <button key={n} type="button" onClick={() => setReviewForm({ ...reviewForm, rating: n })}>
                            <Star size={24} className={n <= reviewForm.rating ? 'fill-gold-400 text-gold-400' : 'text-coolgray/30'} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <textarea value={reviewForm.comment} onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })} placeholder="Share your experience..." rows={3} className="input resize-none" />
                  </div>
                  {reviewState.error && <p className="mt-2 text-xs text-red-600">{reviewState.error}</p>}
                  <button type="submit" className="btn-gold mt-4 w-full">Submit Review</button>
                </>
              )}
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
