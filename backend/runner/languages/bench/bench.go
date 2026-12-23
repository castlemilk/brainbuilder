// Package bench calls the learner's function with one case. It reads the arguments from TEST_ARGS, gives each the type
// the function asks for, and writes the answer as JSON after a marker. It's compiled into the image, so only the answer
// is compiled per run.
package bench

import (
	"encoding/json"
	"fmt"
	"os"
	"reflect"
	"unsafe"
)

const marker = "\x1eBRAINBUILDER_RESULT:"

func stop(why any) {
	fmt.Fprint(os.Stderr, why)
	os.Exit(1)
}

// Run calls the function and writes what it gives back.
func Run(run any) {
	defer func() {
		if problem := recover(); problem != nil {
			stop(problem)
		}
	}()
	var given []any
	if err := json.Unmarshal([]byte(os.Getenv("TEST_ARGS")), &given); err != nil {
		stop("The case could not be read.")
	}
	fn := reflect.ValueOf(run)
	if fn.Type().NumIn() != len(given) || fn.Type().NumOut() != 1 {
		stop("Keep what the function takes and gives back as it was.")
	}
	values := make([]reflect.Value, len(given))
	for i, one := range given {
		values[i] = reflect.New(fn.Type().In(i)).Elem()
		put(values[i], one)
	}
	text, err := json.Marshal(plain(fn.Call(values)[0], 0))
	if err != nil {
		stop("Give back ordinary values only.")
	}
	fmt.Print(marker, string(text))
}

// open gives a field that starts with a small letter back to us to read and write.
func open(field reflect.Value) reflect.Value {
	return reflect.NewAt(field.Type(), unsafe.Pointer(field.UnsafeAddr())).Elem()
}

func put(to reflect.Value, value any) {
	if value == nil {
		// Nowhere in a chain is −1, because a list of whole numbers can't hold nothing.
		if to.Kind() == reflect.Int {
			to.SetInt(-1)
		}
		return
	}
	switch to.Kind() {
	case reflect.Int, reflect.Int64, reflect.Int32:
		to.SetInt(int64(value.(float64)))
	case reflect.Float64:
		to.SetFloat(value.(float64))
	case reflect.Bool:
		to.SetBool(value.(bool))
	case reflect.String:
		to.SetString(value.(string))
	case reflect.Interface:
		to.Set(reflect.ValueOf(value))
	case reflect.Slice:
		all := value.([]any)
		to.Set(reflect.MakeSlice(to.Type(), len(all), len(all)))
		for i, one := range all {
			put(to.Index(i), one)
		}
	case reflect.Pointer:
		to.Set(reflect.New(to.Type().Elem()))
		put(to.Elem(), value)
	case reflect.Struct:
		if row, ok := value.([]any); ok {
			// ["set", 1, 5] becomes Op{"set", {1, 5}}.
			put(open(to.Field(0)), row[0])
			put(open(to.Field(1)), row[1:])
			return
		}
		all := value.(map[string]any)
		for i := 0; i < to.NumField(); i++ {
			put(open(to.Field(i)), all[to.Type().Field(i).Name])
		}
	default:
		stop("Keep what the function takes as it was.")
	}
}

func plain(value reflect.Value, deep int) any {
	if deep > 200 {
		stop("The answer goes round in a circle, or is nested too deep.")
	}
	switch value.Kind() {
	case reflect.Invalid:
		return nil
	case reflect.Interface, reflect.Pointer:
		if value.IsNil() {
			return nil
		}
		return plain(value.Elem(), deep+1)
	case reflect.Slice, reflect.Array:
		all := make([]any, value.Len())
		for i := range all {
			all[i] = plain(value.Index(i), deep+1)
		}
		return all
	case reflect.Map:
		all := map[string]any{}
		for _, key := range value.MapKeys() {
			all[fmt.Sprint(key)] = plain(value.MapIndex(key), deep+1)
		}
		return all
	case reflect.Struct:
		kind, all, row := value.Type().Name(), map[string]any{}, []any{}
		for i := 0; i < value.NumField(); i++ {
			name, part := value.Type().Field(i).Name, plain(value.Field(i), deep+1)
			if kind == "Links" {
				part = nowhere(name, part)
			}
			all[name], row = part, append(row, part)
		}
		if kind == "Run" {
			return row
		}
		return all
	case reflect.Int, reflect.Int8, reflect.Int16, reflect.Int32, reflect.Int64:
		return value.Int()
	case reflect.Uint, reflect.Uint8, reflect.Uint16, reflect.Uint32, reflect.Uint64:
		return value.Uint()
	case reflect.Float32, reflect.Float64:
		return value.Float()
	case reflect.Bool:
		return value.Bool()
	case reflect.String:
		return value.String()
	}
	stop("Give back ordinary values only.")
	return nil
}

// nowhere turns −1 back into nothing in a chain.
func nowhere(name string, part any) any {
	if name == "head" && part == int64(-1) {
		return nil
	}
	if next, ok := part.([]any); ok && name == "next" {
		for i := range next {
			if next[i] == int64(-1) {
				next[i] = nil
			}
		}
	}
	return part
}
