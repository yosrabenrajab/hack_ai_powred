"""
Context retrieval utilities for intelligent chunk selection.

This module implements a simplified RAG (Retrieval-Augmented Generation) approach
using weighted keyword matching to select the most relevant content chunks.
"""

import re
from typing import List, Dict, Set
from collections import Counter


class ContextRetriever:
    """
    Retrieves relevant content chunks using weighted keyword matching.
    
    This is a simplified RAG approach that doesn't require vector databases,
    making it suitable for MVP deployment.
    """
    
    # Common stop words to exclude from keyword extraction
    STOP_WORDS = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'as', 'is', 'was', 'are', 'were', 'been',
        'be', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would',
        'should', 'could', 'may', 'might', 'must', 'can', 'this', 'that',
        'these', 'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they',
        'what', 'which', 'who', 'when', 'where', 'why', 'how'
    }
    
    def __init__(self, min_keyword_length: int = 3):
        """
        Initialize the context retriever.
        
        Args:
            min_keyword_length: Minimum length for a keyword to be considered
        """
        self.min_keyword_length = min_keyword_length
    
    def extract_keywords(self, text: str) -> List[str]:
        """
        Extract meaningful keywords from text.
        
        Algorithm:
        1. Convert to lowercase
        2. Split into words
        3. Remove stop words and short words
        4. Remove special characters
        
        Args:
            text: Text to extract keywords from
            
        Returns:
            List of extracted keywords
        """
        if not text:
            return []
        
        # Convert to lowercase and split into words
        words = re.findall(r'\b\w+\b', text.lower())
        
        # Filter out stop words and short words
        keywords = [
            word for word in words
            if (word not in self.STOP_WORDS and 
                len(word) >= self.min_keyword_length and
                not word.isdigit())
        ]
        
        return keywords
    
    def score_chunk(self, chunk_text: str, keywords: List[str]) -> float:
        """
        Score a chunk based on keyword matches.
        
        Scoring algorithm:
        - Each keyword match adds 1 point
        - Multiple occurrences of same keyword add diminishing returns (sqrt)
        
        Args:
            chunk_text: Text of the chunk to score
            keywords: List of keywords to match against
            
        Returns:
            Score for the chunk (higher is better)
        """
        if not chunk_text or not keywords:
            return 0.0
        
        chunk_lower = chunk_text.lower()
        score = 0.0
        
        for keyword in keywords:
            # Count occurrences of this keyword
            count = chunk_lower.count(keyword)
            if count > 0:
                # Diminishing returns for multiple occurrences
                # First occurrence = 1 point, second = 0.41, third = 0.32, etc.
                score += count ** 0.5
        
        return score
    
    def retrieve_top_chunks(
        self,
        query_text: str,
        chunks: List[Dict[str, any]],
        top_k: int = 5,
        min_score: float = 0.5
    ) -> List[Dict[str, any]]:
        """
        Retrieve the most relevant chunks for a query.
        
        Args:
            query_text: Text to find relevant chunks for (e.g., lesson title + description)
            chunks: List of chunk dictionaries with 'text' and 'tokens' keys
            top_k: Maximum number of chunks to return
            min_score: Minimum score for a chunk to be included
            
        Returns:
            List of top-k most relevant chunks, sorted by relevance
        """
        if not query_text or not chunks:
            return []
        
        # Extract keywords from query
        keywords = self.extract_keywords(query_text)
        
        if not keywords:
            return []
        
        # Score all chunks
        scored_chunks = []
        for chunk in chunks:
            score = self.score_chunk(chunk.get('text', ''), keywords)
            if score >= min_score:
                scored_chunks.append({
                    **chunk,
                    'relevance_score': score
                })
        
        # Sort by score (descending) and take top-k
        scored_chunks.sort(key=lambda x: x['relevance_score'], reverse=True)
        return scored_chunks[:top_k]
    
    def retrieve_from_assets(
        self,
        query_text: str,
        assets: List,
        top_k: int = 5,
        min_score: float = 0.5
    ) -> List[Dict[str, any]]:
        """
        Retrieve relevant chunks from multiple assets.
        
        Args:
            query_text: Text to find relevant chunks for
            assets: List of Asset model instances
            top_k: Maximum number of chunks to return
            min_score: Minimum score for inclusion
            
        Returns:
            List of top-k chunks with asset metadata
        """
        all_chunks = []
        
        # Collect all chunks from all assets
        for asset in assets:
            if not asset.content_chunks:
                continue
            
            for chunk in asset.content_chunks:
                all_chunks.append({
                    **chunk,
                    'asset_id': asset.id,
                    'asset_name': asset.name,
                    'asset_type': asset.file_type
                })
        
        # Retrieve top chunks
        return self.retrieve_top_chunks(query_text, all_chunks, top_k, min_score)


def retrieve_lesson_context(
    lesson_title: str,
    lesson_description: str,
    course_assets: List,
    top_k: int = 5
) -> List[Dict[str, any]]:
    """
    Convenience function to retrieve context for a lesson.
    
    Args:
        lesson_title: Title of the lesson
        lesson_description: Description of the lesson
        course_assets: List of Asset instances for the course
        top_k: Number of chunks to retrieve
        
    Returns:
        List of relevant chunks with metadata
    """
    retriever = ContextRetriever()
    
    # Combine title and description for query
    query_text = f"{lesson_title} {lesson_description}"
    
    return retriever.retrieve_from_assets(
        query_text=query_text,
        assets=course_assets,
        top_k=top_k,
        min_score=0.5
    )
