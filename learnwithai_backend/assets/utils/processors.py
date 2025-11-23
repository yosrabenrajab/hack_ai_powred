"""
Asset processing utilities for text extraction and chunking.

This module handles the conversion of uploaded files (PDF, DOCX) into
searchable text chunks optimized for AI context injection.
"""

import re
from pathlib import Path
from typing import List, Dict, Tuple
from pypdf import PdfReader
from docx import Document
from ai_integration.utils import count_tokens


class TextExtractor:
    """Handles text extraction from various file formats."""
    
    @staticmethod
    def extract_text_from_pdf(file_path: str) -> str:
        """
        Extract text from a PDF file.
        
        Args:
            file_path: Path to the PDF file
            
        Returns:
            Extracted text as a single string
            
        Raises:
            Exception: If PDF reading fails
        """
        try:
            reader = PdfReader(file_path)
            text_parts = []
            
            for page in reader.pages:
                text = page.extract_text()
                if text:
                    text_parts.append(text)
            
            return "\n\n".join(text_parts)
        except Exception as e:
            raise Exception(f"Failed to extract text from PDF: {str(e)}")
    
    @staticmethod
    def extract_text_from_docx(file_path: str) -> str:
        """
        Extract text from a DOCX file.
        
        Extracts text from paragraphs and tables.
        
        Args:
            file_path: Path to the DOCX file
            
        Returns:
            Extracted text as a single string
            
        Raises:
            Exception: If DOCX reading fails
        """
        try:
            doc = Document(file_path)
            text_parts = []
            
            # Extract from paragraphs
            for paragraph in doc.paragraphs:
                if paragraph.text.strip():
                    text_parts.append(paragraph.text)
            
            # Extract from tables
            for table in doc.tables:
                for row in table.rows:
                    row_text = " | ".join(cell.text.strip() for cell in row.cells)
                    if row_text.strip():
                        text_parts.append(row_text)
            
            return "\n\n".join(text_parts)
        except Exception as e:
            raise Exception(f"Failed to extract text from DOCX: {str(e)}")
    
    @staticmethod
    def extract_text(file_path: str, file_type: str = None) -> str:
        """
        Extract text from a file based on its type.
        
        Args:
            file_path: Path to the file
            file_type: File extension (pdf, docx). If None, inferred from path.
            
        Returns:
            Extracted text
            
        Raises:
            ValueError: If file type is not supported
        """
        if file_type is None:
            file_type = Path(file_path).suffix.lower().lstrip('.')
        
        if file_type == 'pdf':
            return TextExtractor.extract_text_from_pdf(file_path)
        elif file_type in ['docx', 'doc']:
            return TextExtractor.extract_text_from_docx(file_path)
        else:
            raise ValueError(f"Unsupported file type: {file_type}")


class TextChunker:
    """
    Handles intelligent text chunking with overlap.
    
    Chunks are created based on paragraphs to preserve semantic meaning,
    with configurable overlap to maintain context across boundaries.
    """
    
    def __init__(
        self,
        chunk_size: int = 700,  # Target words per chunk
        overlap_size: int = 50,  # Overlap words between chunks
        min_chunk_size: int = 100  # Minimum words for a valid chunk
    ):
        """
        Initialize the text chunker.
        
        Args:
            chunk_size: Target number of words per chunk
            overlap_size: Number of words to overlap between chunks
            min_chunk_size: Minimum words for a chunk to be valid
        """
        self.chunk_size = chunk_size
        self.overlap_size = overlap_size
        self.min_chunk_size = min_chunk_size
    
    @staticmethod
    def _split_into_paragraphs(text: str) -> List[str]:
        """Split text into paragraphs."""
        # Split on double newlines or more
        paragraphs = re.split(r'\n\s*\n', text)
        return [p.strip() for p in paragraphs if p.strip()]
    
    @staticmethod
    def _count_words(text: str) -> int:
        """Count words in text."""
        return len(text.split())
    
    def chunk_text(self, text: str) -> List[Dict[str, any]]:
        """
        Chunk text intelligently based on paragraphs with overlap.
        
        Algorithm:
        1. Split text into paragraphs
        2. Group paragraphs to reach target chunk size
        3. Add overlap from previous chunk
        4. Calculate token count for each chunk
        
        Args:
            text: The text to chunk
            
        Returns:
            List of chunk dictionaries with structure:
            [
                {
                    'index': 0,
                    'text': 'chunk content...',
                    'tokens': 150,
                    'words': 120
                },
                ...
            ]
        """
        if not text or not text.strip():
            return []
        
        paragraphs = self._split_into_paragraphs(text)
        if not paragraphs:
            return []
        
        chunks = []
        current_chunk_paragraphs = []
        current_word_count = 0
        previous_overlap_text = ""
        
        for paragraph in paragraphs:
            para_word_count = self._count_words(paragraph)
            
            # If adding this paragraph exceeds chunk size, finalize current chunk
            if current_word_count + para_word_count > self.chunk_size and current_chunk_paragraphs:
                # Finalize current chunk
                chunk_text = "\n\n".join(current_chunk_paragraphs)
                
                # Add overlap from previous chunk if exists
                if previous_overlap_text:
                    chunk_text = previous_overlap_text + "\n\n" + chunk_text
                
                chunks.append({
                    'index': len(chunks),
                    'text': chunk_text,
                    'tokens': count_tokens(chunk_text),
                    'words': self._count_words(chunk_text)
                })
                
                # Prepare overlap for next chunk
                # Take last N words from current chunk
                words = chunk_text.split()
                if len(words) > self.overlap_size:
                    previous_overlap_text = " ".join(words[-self.overlap_size:])
                else:
                    previous_overlap_text = chunk_text
                
                # Start new chunk with current paragraph
                current_chunk_paragraphs = [paragraph]
                current_word_count = para_word_count
            else:
                # Add paragraph to current chunk
                current_chunk_paragraphs.append(paragraph)
                current_word_count += para_word_count
        
        # Handle remaining paragraphs
        if current_chunk_paragraphs:
            chunk_text = "\n\n".join(current_chunk_paragraphs)
            
            # Add overlap from previous chunk if exists
            if previous_overlap_text and chunks:  # Only add overlap if not first chunk
                chunk_text = previous_overlap_text + "\n\n" + chunk_text
            
            # Only add if meets minimum size or is the only chunk
            if self._count_words(chunk_text) >= self.min_chunk_size or not chunks:
                chunks.append({
                    'index': len(chunks),
                    'text': chunk_text,
                    'tokens': count_tokens(chunk_text),
                    'words': self._count_words(chunk_text)
                })
        
        return chunks


def process_file_to_chunks(
    file_path: str,
    file_type: str = None,
    chunk_size: int = 700,
    overlap_size: int = 50
) -> Tuple[str, List[Dict[str, any]]]:
    """
    Complete pipeline: extract text and chunk it.
    
    Args:
        file_path: Path to the file
        file_type: File extension (optional)
        chunk_size: Target words per chunk
        overlap_size: Overlap words between chunks
        
    Returns:
        Tuple of (full_text, chunks_list)
    """
    # Extract text
    extractor = TextExtractor()
    full_text = extractor.extract_text(file_path, file_type)
    
    # Chunk text
    chunker = TextChunker(chunk_size=chunk_size, overlap_size=overlap_size)
    chunks = chunker.chunk_text(full_text)
    
    return full_text, chunks


def generate_quick_summary(text: str, max_chars: int = 2000) -> str:
    """
    Generate a quick summary by taking the first N characters.
    
    This is a placeholder until AI-powered summarization is implemented.
    
    Args:
        text: Full text to summarize
        max_chars: Maximum characters for summary
        
    Returns:
        Summary text
    """
    if len(text) <= max_chars:
        return text
    
    # Try to cut at a sentence boundary
    summary = text[:max_chars]
    last_period = summary.rfind('.')
    
    if last_period > max_chars * 0.8:  # If we can cut near the end
        return summary[:last_period + 1]
    
    return summary + "..."
