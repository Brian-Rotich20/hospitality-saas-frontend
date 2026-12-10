export interface ListingReview {
  id: string;
  rating: number;
  title: string | null;
  body: string;
  vendorReply: string | null;
  createdAt: string;
  customer: { id: string; fullName: string | null };
}

export interface ListingReviews {
  reviews: ListingReview[];
  stats: Record<'total' | 'five' | 'four' | 'three' | 'two' | 'one', number> & { average: number | null };
}
