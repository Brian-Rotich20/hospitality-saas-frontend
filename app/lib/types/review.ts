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

export interface AdminReview extends Omit<ListingReview, 'customer'> {
  customer: { fullName: string | null };
  listingId: string;
  listing: { title: string };
  isVisible: boolean;
}
