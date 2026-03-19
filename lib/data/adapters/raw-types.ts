export interface RawSentence {
  sContent?: string;
  sCn?: string;
}

export interface RawPhrase {
  pContent?: string;
  pCn?: string;
}

export interface RawTranslation {
  pos?: string;
  tranCn?: string;
}

export interface RawWordContent {
  sentence?: {
    sentences?: RawSentence[];
  };
  phrase?: {
    phrases?: RawPhrase[];
  };
  trans?: RawTranslation[];
  usphone?: string;
  ukphone?: string;
  phone?: string;
  usspeech?: string;
  ukspeech?: string;
  speech?: string;
}

export interface RawWordNode {
  wordHead?: string;
  wordId?: string;
  content?: RawWordContent;
}

export interface RawVocabularyEntry {
  wordRank?: number;
  headWord?: string;
  bookId?: string;
  content?: {
    word?: RawWordNode;
  };
}
