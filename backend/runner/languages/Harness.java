import java.lang.reflect.*;
import java.util.*;

/**
 * Calls the learner's method with one case. It reads the arguments from TEST_ARGS, gives each the type the method asks
 * for, and writes the answer as JSON after a marker. It's compiled into the image, so only the answer is compiled per run.
 */
public class Harness {
  static final String MARKER = "\u001eBRAINBUILDER_RESULT:";

  public static void main(String[] args) throws Exception {
    Method method = null;
    Class<?> type = Class.forName("Solution");
    List<Object> given = asList(new Reader(System.getenv("TEST_ARGS")).read());
    for (Method one : type.getDeclaredMethods()) if (one.getName().equals(args[0]) && one.getParameterCount() == given.size()) method = one;
    if (method == null) throw fail("Keep a method called " + args[0] + " that takes " + given.size() + " things.");
    Constructor<?> fresh = type.getDeclaredConstructor();
    fresh.setAccessible(true);
    method.setAccessible(true);
    Type[] wants = method.getGenericParameterTypes();
    Object[] values = new Object[wants.length];
    for (int i = 0; i < wants.length; i++) values[i] = as(wants[i], given.get(i));
    Object answer;
    try {
      answer = method.invoke(fresh.newInstance(), values);
    } catch (InvocationTargetException wrapped) {
      Throwable cause = wrapped.getCause();
      String place = "";
      for (StackTraceElement one : cause.getStackTrace()) if ("Solution.java".equals(one.getFileName())) { place = " on line " + one.getLineNumber(); break; }
      throw fail(cause + place);
    }
    StringBuilder out = new StringBuilder(MARKER);
    say(out, answer, 0);
    System.out.print(out);
    System.out.flush();
    System.exit(0);
  }

  static RuntimeException fail(String why) {
    System.out.flush();
    System.err.print(why.length() > 900 ? why.substring(0, 900) : why);
    System.err.flush();
    System.exit(1);
    return new RuntimeException();
  }

  @SuppressWarnings("unchecked")
  static List<Object> asList(Object value) { return (List<Object>) value; }

  static Object as(Type want, Object value) throws Exception {
    if (want instanceof ParameterizedType full) {
      Class<?> raw = (Class<?>) full.getRawType();
      Type[] of = full.getActualTypeArguments();
      if (value == null) return null;
      if (Map.class.isAssignableFrom(raw)) {
        Map<Object, Object> map = new LinkedHashMap<>();
        for (Map.Entry<?, ?> one : ((Map<?, ?>) value).entrySet()) map.put(of[0] == Integer.class ? (Object) Integer.valueOf((String) one.getKey()) : one.getKey(), as(of[1], one.getValue()));
        return map;
      }
      Collection<Object> all = Set.class.isAssignableFrom(raw) ? new LinkedHashSet<>() : new ArrayList<>();
      for (Object one : asList(value)) all.add(as(of[0], one));
      return all;
    }
    Class<?> type = (Class<?>) want;
    if (type.isArray()) {
      List<Object> all = asList(value);
      Object array = Array.newInstance(type.getComponentType(), all.size());
      for (int i = 0; i < all.size(); i++) Array.set(array, i, as(type.getComponentType(), all.get(i)));
      return array;
    }
    // Nowhere in a chain is −1, because a list of whole numbers can't hold nothing.
    if (value == null) return type == int.class ? (Object) (-1) : null;
    if (type == int.class || type == Integer.class) return ((Number) value).intValue();
    if (type == long.class || type == Long.class) return ((Number) value).longValue();
    if (type == double.class || type == Double.class) return ((Number) value).doubleValue();
    if (type == char.class || type == Character.class) return ((String) value).charAt(0);
    if (type == boolean.class || type == Boolean.class || type == String.class || type == Object.class) return value;
    if (value instanceof List<?> row) {
      // ["set", 1, 5] becomes Op("set", {1, 5}).
      Constructor<?> make = type.getDeclaredConstructors()[0];
      make.setAccessible(true);
      return make.newInstance(row.get(0), as(int[].class, row.subList(1, row.size())));
    }
    Map<?, ?> given = (Map<?, ?>) value;
    Constructor<?> make = type.getDeclaredConstructors()[0];
    make.setAccessible(true);
    Object[] blank = new Object[make.getParameterCount()];
    for (int i = 0; i < blank.length; i++) blank[i] = make.getParameterTypes()[i] == int.class ? (Object) 0 : null;
    Object made = make.newInstance(blank);
    for (Field field : type.getDeclaredFields()) if (given.containsKey(field.getName())) { field.setAccessible(true); field.set(made, as(field.getGenericType(), given.get(field.getName()))); }
    return made;
  }

  static void say(StringBuilder out, Object value, int deep) throws Exception {
    if (deep > 200) throw fail("The answer goes round in a circle, or is nested too deep.");
    if (out.length() > 200000) throw fail("The answer is too long.");
    if (value == null) { out.append("null"); return; }
    if (value instanceof Double || value instanceof Float) { double number = ((Number) value).doubleValue(); if (Double.isNaN(number) || Double.isInfinite(number)) throw fail("Give back ordinary numbers only."); }
    if (value instanceof Number || value instanceof Boolean) { out.append(value); return; }
    if (value instanceof CharSequence || value instanceof Character) { quote(out, value.toString()); return; }
    if (value.getClass().isArray() || value instanceof Iterable<?>) {
      List<Object> all = new ArrayList<>();
      if (value instanceof Iterable<?> each) for (Object one : each) all.add(one); else for (int i = 0; i < Array.getLength(value); i++) all.add(Array.get(value, i));
      out.append('[');
      for (int i = 0; i < all.size(); i++) { if (i > 0) out.append(','); say(out, all.get(i), deep + 1); }
      out.append(']');
      return;
    }
    boolean row = value.getClass().getSimpleName().equals("Run"), chain = value.getClass().getSimpleName().equals("Links"), first = true;
    out.append(row ? '[' : '{');
    if (value instanceof Map<?, ?> map) {
      for (Map.Entry<?, ?> one : map.entrySet()) { if (!first) out.append(','); first = false; quote(out, String.valueOf(one.getKey())); out.append(':'); say(out, one.getValue(), deep + 1); }
    } else for (Field field : value.getClass().getDeclaredFields()) {
      if (Modifier.isStatic(field.getModifiers())) continue;
      field.setAccessible(true);
      if (!first) out.append(',');
      first = false;
      if (!row) { quote(out, field.getName()); out.append(':'); }
      Object part = field.get(value);
      if (chain && field.getName().equals("head") && Integer.valueOf(-1).equals(part)) part = null;
      if (chain && field.getName().equals("next") && part instanceof int[] next) { Integer[] shown = new Integer[next.length]; for (int i = 0; i < next.length; i++) shown[i] = next[i] == -1 ? null : next[i]; part = shown; }
      say(out, part, deep + 1);
    }
    out.append(row ? ']' : '}');
  }

  static void quote(StringBuilder out, String text) {
    out.append('"');
    for (char one : text.toCharArray()) { if (one == '"' || one == '\\') out.append('\\').append(one); else if (one < 32 || one > 126) out.append(String.format("\\u%04x", (int) one)); else out.append(one); }
    out.append('"');
  }

  static final class Reader {
    final String text;
    int at;

    Reader(String text) { this.text = text; }

    char next() { while (" \n\t\r".indexOf(text.charAt(at)) >= 0) at++; return text.charAt(at); }

    Object read() {
      char one = next();
      if (one == '[') {
        List<Object> all = new ArrayList<>();
        at++;
        while (next() != ']') { all.add(read()); if (next() == ',') at++; }
        at++;
        return all;
      }
      if (one == '{') {
        Map<String, Object> all = new LinkedHashMap<>();
        at++;
        while (next() != '}') { String key = (String) read(); next(); at++; all.put(key, read()); if (next() == ',') at++; }
        at++;
        return all;
      }
      if (one == '"') {
        StringBuilder out = new StringBuilder();
        for (at++; text.charAt(at) != '"'; at++) {
          if (text.charAt(at) != '\\') { out.append(text.charAt(at)); continue; }
          char mark = text.charAt(++at);
          if (mark == 'u') { out.append((char) Integer.parseInt(text.substring(at + 1, at + 5), 16)); at += 4; }
          else out.append("nrtbf".indexOf(mark) >= 0 ? "\n\r\t\b\f".charAt("nrtbf".indexOf(mark)) : mark);
        }
        at++;
        return out.toString();
      }
      int from = at;
      while (at < text.length() && ",]} \n\t\r".indexOf(text.charAt(at)) < 0) at++;
      String word = text.substring(from, at);
      return switch (word) { case "true" -> true; case "false" -> false; case "null" -> null; default -> word.matches("-?\\d+") ? (Object) Long.valueOf(word) : Double.valueOf(word); };
    }
  }
}
