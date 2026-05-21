import { createContext, useContext, useReducer, useEffect } from 'react';
import { storage } from '../utils/storage';

const ListsContext = createContext(null);

const initialState = {
  lists: [],
  apiKey: '',
  loading: true,
};

function reducer(state, action) {
  switch (action.type) {
    case 'INIT':
      return { ...state, ...action.payload, loading: false };
    case 'SET_API_KEY':
      return { ...state, apiKey: action.payload };
    case 'ADD_LIST':
      return { ...state, lists: [...state.lists, action.payload] };
    case 'UPDATE_LIST':
      return {
        ...state,
        lists: state.lists.map((l) =>
          l.id === action.payload.id ? action.payload : l
        ),
      };
    case 'DELETE_LIST':
      return { ...state, lists: state.lists.filter((l) => l.id !== action.id) };
    default:
      return state;
  }
}

export function ListsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Load from storage on mount
  useEffect(() => {
    storage.get(['lists', 'apiKey']).then((data) => {
      dispatch({
        type: 'INIT',
        payload: {
          lists: data.lists || [],
          apiKey: data.apiKey || '',
        },
      });
    });
  }, []);

  // Save to storage whenever state changes
  useEffect(() => {
    if (!state.loading) {
      storage.set({ lists: state.lists, apiKey: state.apiKey });
    }
  }, [state.lists, state.apiKey, state.loading]);

  // Actions
  const addList = (name) => {
    const newList = {
      id: crypto.randomUUID(),
      name,
      channels: [],
      createdAt: Date.now(),
    };
    dispatch({ type: 'ADD_LIST', payload: newList });
    return newList;
  };

  const updateList = (list) => dispatch({ type: 'UPDATE_LIST', payload: list });
  const deleteList = (id) => dispatch({ type: 'DELETE_LIST', id });
  const setApiKey = (key) => dispatch({ type: 'SET_API_KEY', payload: key });

  return (
    <ListsContext.Provider
      value={{ ...state, addList, updateList, deleteList, setApiKey }}
    >
      {children}
    </ListsContext.Provider>
  );
}

export const useLists = () => useContext(ListsContext);
