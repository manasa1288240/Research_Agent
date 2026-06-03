# ORION

ORION is an AI-powered Research Agent that automates web research using Retrieval-Augmented Generation (RAG).

## Features

- Web Search using DDGS
- Web Scraping using BeautifulSoup
- Semantic Retrieval using ChromaDB
- Local Embeddings using nomic-embed-text
- Report Generation using Gemini
- React Frontend
- Flask Backend

## Architecture

User
↓
React Frontend
↓
Flask Backend
↓
DDGS Search
↓
BeautifulSoup
↓
Embeddings
↓
ChromaDB
↓
Gemini
↓
Research Report

## Tech Stack

Frontend:
- React
- TypeScript
- Vite

Backend:
- Flask
- ChromaDB
- DDGS
- BeautifulSoup
- Gemini API

## Setup

Backend:

```bash
pip install -r requirements.txt
python app.py

Frontend:

npm install
npm run dev