from google import genai
from dotenv import load_dotenv
import os


load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY")
)


def generate_report(query, context):

    prompt = f"""
You are an expert AI research analyst.

Generate a detailed professional research report.

TOPIC:
{query}

RESEARCH CONTEXT:
{context}

Structure:

# Research Report

## Executive Summary

## Introduction

## Current State of the Field

## Key Technologies and Concepts

## Applications and Use Cases

## Challenges and Limitations

## Future Directions

## Conclusion

Use markdown formatting.
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    return response.text