import axios from 'axios';

const API_BASE_URL = (globalThis as any).process?.env?.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

// Type definitions
export interface Node {
  id: string;
  label: string;
  type: string;
  provenance: [number, number, number][];
  confidence?: number;
  created_at: string;
  updated_at: string;
}

export interface Edge {
  source: string;
  target: string;
  type: string;
  weight: number;
  extraction_id?: number;
  created_at: string;
}

export interface GraphData {
  nodes: Node[];
  edges: Edge[];
}

export interface SearchResult {
  type: 'note' | 'node';
  id: string;
  content: string;
  score: number;
  metadata: Record<string, any>;
}

export const ingestAPI = {
  ingestFile: async (file: File): Promise<{ note_ids: number[] }> => {
    const url = `${API_BASE_URL}/api/ingest/file`;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data;
    } catch (error) {
      throw new Error(`Upload failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

export const graphAPI = {
  getStats: async (): Promise<{
    num_nodes: number;
    num_edges: number;
    density: number;
  }> => {
    const url = `${API_BASE_URL}/api/graph/stats`;

    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch graph stats: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  getGraph: async (nodeId?: string, depth?: number): Promise<GraphData> => {
    const params = new URLSearchParams();
    if (nodeId) params.append('node_id', nodeId);
    if (depth) params.append('depth', Math.floor(depth).toString());

    const url = `${API_BASE_URL}/api/graph${params.toString() ? '?' + params.toString() : ''}`;

    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch graph: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },

  getNode: async (nodeId: string): Promise<Node> => {
    const url = `${API_BASE_URL}/api/graph/node/${nodeId}`;

    try {
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      throw new Error(`Failed to fetch node: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};

export const searchAPI = {
  semantic: async (query: string, topK: number = 10, searchType: string = 'both'): Promise<SearchResult[]> => {
    const url = `${API_BASE_URL}/api/search/semantic`;

    try {
      const response = await axios.post(url, {
        q: query,
        top_k: topK,
        search_type: searchType,
      });
      return response.data.results;
    } catch (error) {
      throw new Error(`Search failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  },
};
