export type ParishLibraryPhotoEvent = {
  id: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  photos: string[];
};

export type ParishLibraryDocument = {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string;
  fileName: string;
};
