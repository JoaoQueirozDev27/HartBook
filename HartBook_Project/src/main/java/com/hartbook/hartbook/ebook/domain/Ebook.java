package com.hartbook.hartbook.ebook.domain; import java.util.List;

import com.hartbook.hartbook.shared.validation.Validators;
public record Ebook(long id,long organizationId,String title,EbookTheme theme,String customTheme,List<ColorScheme> colorScheme,String rules,String targetAudience,String languageType,String observations,EbookStatus status){ public Ebook { if(organizationId<=0)throw new IllegalArgumentException("organizationId must be positive");title=Validators.required(title,"title");if(theme==null)throw new IllegalArgumentException("theme is required");if(theme==EbookTheme.OTHER)customTheme=Validators.required(customTheme,"customTheme");if(colorScheme==null)throw new IllegalArgumentException("colorScheme is required");if(status==null)status=EbookStatus.DRAFT;} }
