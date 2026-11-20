package com.hartbook.hartbook.shared.validation;
import java.util.regex.Pattern;
public final class Validators {
 private static final Pattern HEX=Pattern.compile("^#[0-9A-Fa-f]{6}$");
 private Validators(){}
 public static String required(String value,String field){ if(value==null||value.isBlank()) throw new IllegalArgumentException(field+" cannot be null or blank"); return value.trim(); }
 public static void max(String value,int limit,String field){ if(value.length()>limit) throw new IllegalArgumentException(field+" cannot be longer than "+limit); }
 public static String hex(String value){ required(value,"colorHex"); if(!HEX.matcher(value).matches()) throw new IllegalArgumentException("colorHex must use #RRGGBB format"); return value.toUpperCase(); }
}
