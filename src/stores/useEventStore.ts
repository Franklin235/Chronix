import { create } from 'zustand';
import {
  ChronixEvent,
  EventType,
  EventCategory,
  getEventsByUser,
  getBirthdays,
  getUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from '../db';

interface EventState {
  events:     ChronixEvent[];
  isLoading:  boolean;
  error:      string | null;

  loadEvents:    (userId: string) => void;
  addEvent:      (userId: string, data: {
    title:          string;
    type:           EventType;
    event_date:     string;
    category?:      EventCategory;
    repeat_yearly?: boolean;
    note?:          string;
  }) => void;
  editEvent:     (eventId: string, data: Partial<ChronixEvent>) => void;
  removeEvent:   (eventId: string) => void;

  getBirthdays:      () => ChronixEvent[];
  getOtherEvents:    () => ChronixEvent[];
  getUpcoming:       (limit?: number) => ChronixEvent[];
}

export const useEventStore = create<EventState>()((set, get) => ({
  events:    [],
  isLoading: false,
  error:     null,

  loadEvents: (userId) => {
    set({ isLoading: true, error: null });
    try {
      const events = getEventsByUser(userId);
      set({ events, isLoading: false });
    } catch (e) {
      set({ error: 'Erreur lors du chargement', isLoading: false });
    }
  },

  addEvent: (userId, data) => {
    try {
      const newEvent = createEvent(userId, data);
      set(state => ({ events: [...state.events, newEvent] }));
    } catch (e) {
      set({ error: 'Erreur lors de la création' });
    }
  },

  editEvent: (eventId, data) => {
    try {
      updateEvent(eventId, data);
      set(state => ({
        events: state.events.map(e =>
          e.id === eventId ? { ...e, ...data } : e
        ),
      }));
    } catch (e) {
      set({ error: 'Erreur lors de la modification' });
    }
  },

  removeEvent: (eventId) => {
    try {
      deleteEvent(eventId);
      set(state => ({
        events: state.events.filter(e => e.id !== eventId),
      }));
    } catch (e) {
      set({ error: 'Erreur lors de la suppression' });
    }
  },

  getBirthdays: () =>
    get().events.filter(e => e.type === 'birthday'),

  getOtherEvents: () =>
    get().events.filter(e => e.type === 'other'),

  getUpcoming: (limit = 5) => {
    const today = new Date().toISOString().split('T')[0];
    return get().events
      .filter(e => e.event_date >= today)
      .sort((a, b) => a.event_date.localeCompare(b.event_date))
      .slice(0, limit);
  },
}));