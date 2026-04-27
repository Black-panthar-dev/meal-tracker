import { useEffect, useState, useMemo, useRef } from 'react';

const STORAGE_KEY = 'meal-tracker-mobile-v1';
const WATER_GOAL = 8;
const CALORIE_GOAL = 2000;
const PROTEIN_GOAL = 150;
const MEAL_TYPES = ['breakfast', 'lunch', 'dinner', 'snack'];

const QUICK_MEALS = [
  {
    name: 'Greek yogurt bowl',
    type: 'breakfast',
    calories: '320',
    protein: '20',
    carbs: '34',
    fat: '11',
    notes: 'Berries, honey, and granola.',
  },
  {
    name: 'Chicken rice bowl',
    type: 'lunch',
    calories: '560',
    protein: '38',
    carbs: '52',
    fat: '18',
    notes: 'Lean protein with rice and greens.',
  },
  {
    name: 'Salmon dinner',
    type: 'dinner',
    calories: '610',
    protein: '42',
    carbs: '28',
    fat: '31',
    notes: 'Salmon, vegetables, and sweet potato.',
  },
];

const FOOD_DEFAULTS = {
  apple: { calories: '95', protein: '0', carbs: '25', fat: '0' },
  banana: { calories: '105', protein: '1', carbs: '27', fat: '0' },
  egg: { calories: '70', protein: '6', carbs: '0', fat: '5' },
  'chicken breast': { calories: '165', protein: '31', carbs: '0', fat: '4' },
  'white rice': { calories: '200', protein: '4', carbs: '45', fat: '0' },
  avocado: { calories: '160', protein: '2', carbs: '9', fat: '15' },
};

function getToday() {
  return new Date().toISOString().slice(0, 10);
}

function emptyMealForm(date) {
  return {
    name: '',
    type: 'breakfast',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    notes: '',
    date,
  };
}

function toNumber(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function readStoredState(today) {
  const fallback = {
    meals: [],
    waterByDate: { [today]: 3 },
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return fallback;
    }

    const parsed = JSON.parse(raw);
    return {
      meals: Array.isArray(parsed.meals) ? parsed.meals : fallback.meals,
      waterByDate:
        parsed.waterByDate && typeof parsed.waterByDate === 'object'
          ? parsed.waterByDate
          : fallback.waterByDate,
    };
  } catch {
    return fallback;
  }
}

function MealCard({ meal, onEdit, onDelete }) {
  return (
    <article className="meal-card">
      <div className="meal-top">
        <div>
          <span className="meal-type">{meal.type}</span>
          <h3>{meal.name}</h3>
        </div>
        <strong>{meal.calories} cal</strong>
      </div>
      <p className="meal-macros">
        P {meal.protein}g • C {meal.carbs}g • F {meal.fat}g
      </p>
      {meal.notes ? <p className="meal-notes">{meal.notes}</p> : null}
      <div className="meal-actions">
        <button type="button" className="ghost-button" onClick={() => onEdit(meal)}>Edit</button>
        <button type="button" className="ghost-button danger" onClick={() => onDelete(meal.id)}>Delete</button>
      </div>
    </article>
  );
}

export default function App() {
  const today = getToday();
  const [selectedDate, setSelectedDate] = useState(today);
  const [meals, setMeals] = useState([]);
  const [waterByDate, setWaterByDate] = useState({});
  const [mealForm, setMealForm] = useState(emptyMealForm(today));
  const [editingId, setEditingId] = useState(null);
  const [activeType, setActiveType] = useState('all');
  const [statusMessage, setStatusMessage] = useState('Your meal log is ready for today.');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const storedState = readStoredState(today);
    setMeals(storedState.meals);
    setWaterByDate(storedState.waterByDate);
  }, [today]);

  useEffect(() => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        meals,
        waterByDate,
      })
    );
  }, [meals, waterByDate]);

  useEffect(() => {
    setMealForm((currentForm) => {
      if (editingId) {
        return currentForm;
      }

      return {
        ...currentForm,
        date: selectedDate,
      };
    });
  }, [editingId, selectedDate]);

  const mealsForDay = useMemo(() => {
    return meals
      .filter((meal) => meal.date === selectedDate)
      .sort((a, b) => MEAL_TYPES.indexOf(a.type) - MEAL_TYPES.indexOf(b.type));
  }, [meals, selectedDate]);

  const visibleMeals = useMemo(() => {
    return activeType === 'all' ? mealsForDay : mealsForDay.filter((meal) => meal.type === activeType);
  }, [mealsForDay, activeType]);

  const totals = useMemo(() => mealsForDay.reduce(
    (summary, meal) => ({
      calories: summary.calories + toNumber(meal.calories),
      protein: summary.protein + toNumber(meal.protein),
      carbs: summary.carbs + toNumber(meal.carbs),
      fat: summary.fat + toNumber(meal.fat),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  ), [mealsForDay]);

  const waterCount = waterByDate[selectedDate] || 0;

  const handleChange = (field, value) => {
    let updates = { [field]: value };

    // Auto-fill logic for food names
    if (field === 'name') {
      const match = FOOD_DEFAULTS[value.toLowerCase().trim()];
      if (match) {
        updates = { ...updates, ...match };
        setStatusMessage(`Default nutritional data added for ${value.trim()}.`);
      }
    }

    setMealForm((currentForm) => {
      return { ...currentForm, ...updates };
    });
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setStatusMessage('AI is analyzing your photo...');

    const reader = new FileReader();
    reader.onloadend = async () => {
      try {
        const base64Image = reader.result;
        const response = await fetch('/api/analyze-food', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64Image }),
        });

        if (!response.ok) throw new Error('Analysis failed');

        const data = await response.json();
        setMealForm((prev) => ({ ...prev, ...data }));
        setStatusMessage(`AI identified: ${data.name}. You can now save it.`);
      } catch (error) {
        console.error('Image analysis error:', error);
        setStatusMessage('Could not analyze photo. Please try manual entry.');
      } finally {
        setIsAnalyzing(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };

    reader.readAsDataURL(file);
  };

  const clearForm = () => {
    setEditingId(null);
    setMealForm(emptyMealForm(selectedDate));
  };

  const applyQuickMeal = (meal) => {
    setEditingId(null);
    setMealForm({
      ...meal,
      date: selectedDate,
    });
    setStatusMessage(`Loaded ${meal.name.toLowerCase()} into the form.`);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!mealForm.name.trim()) {
      setStatusMessage('Add a meal name before saving.');
      return;
    }

    const normalizedMeal = {
      id: editingId || createId(),
      name: mealForm.name.trim(),
      type: mealForm.type,
      calories: mealForm.calories || '0',
      protein: mealForm.protein || '0',
      carbs: mealForm.carbs || '0',
      fat: mealForm.fat || '0',
      notes: mealForm.notes.trim(),
      date: mealForm.date,
    };

    setMeals((currentMeals) => {
      if (editingId) {
        return currentMeals.map((meal) => (meal.id === editingId ? normalizedMeal : meal));
      }

      return [normalizedMeal, ...currentMeals];
    });

    setStatusMessage(editingId ? 'Meal updated.' : 'Meal saved to your tracker.');
    clearForm();
  };

  const startEditMeal = (meal) => {
    setEditingId(meal.id);
    setMealForm({
      name: meal.name,
      type: meal.type,
      calories: meal.calories,
      protein: meal.protein,
      carbs: meal.carbs,
      fat: meal.fat,
      notes: meal.notes,
      date: meal.date,
    });
    setStatusMessage(`Editing ${meal.name.toLowerCase()}.`);
  };

  const deleteMeal = (mealId) => {
    setMeals((currentMeals) => currentMeals.filter((meal) => meal.id !== mealId));
    if (editingId === mealId) {
      clearForm();
    }
    setStatusMessage('Meal removed.');
  };

  const setWater = (nextValue) => {
    setWaterByDate((currentWater) => ({
      ...currentWater,
      [selectedDate]: Math.max(0, nextValue),
    }));
  };

  return (
    <div className="app-shell">
      <div className="screen">
        <header className="hero-card">
          <div className="hero-copy">
            <span className="eyebrow">Meal Tracker</span>
            <h1>Track meals, macros, and water in one simple mobile app.</h1>
            <p>
              Log meals fast, watch daily calories and protein, and keep hydration visible without
              extra setup.
            </p>
          </div>

          <div className="date-card">
            <label htmlFor="selectedDate">Tracking date</label>
            <input
              id="selectedDate"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
            />
            <p>{statusMessage}</p>
          </div>
        </header>

        <section className="summary-grid" aria-label="Daily nutrition summary">
          <article className="summary-card accent-card">
            <span>Calories</span>
            <strong>{totals.calories} / {CALORIE_GOAL}</strong>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${Math.min((totals.calories / CALORIE_GOAL) * 100, 100)}%` }}></div>
            </div>
          </article>
          <article className="summary-card">
            <span>Protein</span>
            <strong>{totals.protein}g / {PROTEIN_GOAL}g</strong>
            <div className="progress-bar protein">
              <div className="progress-fill" style={{ width: `${Math.min((totals.protein / PROTEIN_GOAL) * 100, 100)}%` }}></div>
            </div>
          </article>
          <article className="summary-card">
            <span>Fat</span>
            <strong>{totals.fat}g</strong>
            <small>Balanced at a glance</small>
          </article>
          <article className="summary-card water-card">
            <span>Water</span>
            <strong>{waterCount}/{WATER_GOAL}</strong>
            <small>glasses today</small>
          </article>
        </section>

        <main className="content-grid">
          <section className="panel">
            <div className="section-head">
              <div>
                <span className="section-tag">Quick Add</span>
                <h2>New meal</h2>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  hidden
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                />
                <button 
                  type="button" 
                  className="ghost-button" 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                >
                  {isAnalyzing ? 'Scanning...' : 'Scan Photo'}
                </button>
                <button type="button" className="ghost-button" onClick={clearForm}>
                  {editingId ? 'Cancel edit' : 'Clear'}
                </button>
              </div>
            </div>

            <div className="quick-meals" aria-label="Quick meal presets">
              {QUICK_MEALS.map((meal) => (
                <button
                  key={meal.name}
                  type="button"
                  className="chip-button"
                  onClick={() => applyQuickMeal(meal)}
                >
                  {meal.name}
                </button>
              ))}
            </div>

            <form className="meal-form" onSubmit={handleSubmit}>
              <label htmlFor="mealName">Meal name</label>
              <input
                id="mealName"
                type="text"
                value={mealForm.name}
                onChange={(event) => handleChange('name', event.target.value)}
                placeholder="Avocado toast"
              />

              <div className="inline-grid">
                <div>
                  <label htmlFor="mealType">Type</label>
                  <select
                    id="mealType"
                    value={mealForm.type}
                    onChange={(event) => handleChange('type', event.target.value)}
                  >
                    {MEAL_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="mealDate">Date</label>
                  <input
                    id="mealDate"
                    type="date"
                    value={mealForm.date}
                    onChange={(event) => handleChange('date', event.target.value)}
                  />
                </div>
              </div>

              <div className="macro-grid">
                <div>
                  <label htmlFor="calories">Calories</label>
                  <input
                    id="calories"
                    type="number"
                    min="0"
                    value={mealForm.calories}
                    onChange={(event) => handleChange('calories', event.target.value)}
                    placeholder="420"
                  />
                </div>
                <div>
                  <label htmlFor="protein">Protein</label>
                  <input
                    id="protein"
                    type="number"
                    min="0"
                    value={mealForm.protein}
                    onChange={(event) => handleChange('protein', event.target.value)}
                    placeholder="24"
                  />
                </div>
                <div>
                  <label htmlFor="carbs">Carbs</label>
                  <input
                    id="carbs"
                    type="number"
                    min="0"
                    value={mealForm.carbs}
                    onChange={(event) => handleChange('carbs', event.target.value)}
                    placeholder="38"
                  />
                </div>
                <div>
                  <label htmlFor="fat">Fat</label>
                  <input
                    id="fat"
                    type="number"
                    min="0"
                    value={mealForm.fat}
                    onChange={(event) => handleChange('fat', event.target.value)}
                    placeholder="14"
                  />
                </div>
              </div>

              <label htmlFor="notes">Notes</label>
              <textarea
                id="notes"
                rows="3"
                value={mealForm.notes}
                onChange={(event) => handleChange('notes', event.target.value)}
                placeholder="Ingredients, prep notes, or how you felt."
              />

              <button type="submit" className="primary-button">
                {editingId ? 'Update meal' : 'Save meal'}
              </button>
            </form>
          </section>

          <section className="panel">
            <div className="section-head">
              <div>
                <span className="section-tag">Today</span>
                <h2>Daily log</h2>
              </div>
              <div className="water-actions" aria-label="Water controls">
                <button type="button" className="icon-button" onClick={() => setWater(waterCount - 1)}>
                  -
                </button>
                <button type="button" className="icon-button" onClick={() => setWater(waterCount + 1)}>
                  +
                </button>
              </div>
            </div>

            <div className="type-filters" aria-label="Meal type filters">
              {['all', ...MEAL_TYPES].map((type) => (
                <button
                  key={type}
                  type="button"
                  className={type === activeType ? 'filter-button active' : 'filter-button'}
                  onClick={() => setActiveType(type)}
                >
                  {type}
                </button>
              ))}
            </div>

            <div className="meal-list">
              {visibleMeals.length > 0 ? (
                visibleMeals.map((meal) => (
                  <MealCard 
                    key={meal.id} 
                    meal={meal} 
                    onEdit={startEditMeal} 
                    onDelete={deleteMeal} 
                  />
                ))
              ) : (
                <div className="empty-state">
                  <h3>No meals yet</h3>
                  <p>Add your first item to start tracking this day.</p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
