package de.phil.fitness.backend.user.api;

import java.util.Locale;

import org.springframework.context.i18n.LocaleContextHolder;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.servlet.DispatcherServlet;
import org.springframework.web.servlet.LocaleResolver;

import de.phil.fitness.backend.auth.CurrentUser;
import de.phil.fitness.backend.user.model.UserSettings;
import de.phil.fitness.backend.user.repository.UserSettingsRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Resolves the request locale from the language in the settings of the authenticated user, read once per request.
 * Unauthenticated requests are English. Code reads the result through {@code LocaleContextHolder.getLocale()}.
 */
@Component(DispatcherServlet.LOCALE_RESOLVER_BEAN_NAME)
public class UserLanguageLocaleResolver implements LocaleResolver {

    private static final String ATTRIBUTE = UserLanguageLocaleResolver.class.getName() + ".locale";
    private static final String NAME_ATTRIBUTE = UserLanguageLocaleResolver.class.getName() + ".exerciseNameLocale";

    private final CurrentUser currentUser;
    private final UserSettingsRepository userSettingsRepository;

    public UserLanguageLocaleResolver(CurrentUser currentUser, UserSettingsRepository userSettingsRepository) {
        this.currentUser = currentUser;
        this.userSettingsRepository = userSettingsRepository;
    }

    @Override
    public Locale resolveLocale(HttpServletRequest request) {
        if (request.getAttribute(ATTRIBUTE) instanceof Locale cached) {
            return cached;
        }
        Locale locale = Locale.ENGLISH;
        Locale nameLocale = Locale.ENGLISH;
        if (SecurityContextHolder.getContext().getAuthentication() instanceof JwtAuthenticationToken) {
            UserSettings settings = userSettingsRepository.findById(currentUser.currentUserId()).orElse(null);
            if (settings != null) {
                locale = settings.getLanguage().getLocale();
                nameLocale = settings.isEnglishExerciseNames() ? Locale.ENGLISH : locale;
            }
        }
        request.setAttribute(ATTRIBUTE, locale);
        request.setAttribute(NAME_ATTRIBUTE, nameLocale);
        return locale;
    }

    /**
     * The locale in which catalog exercise names are shown: English if the user chose English exercise names,
     * otherwise the request locale.
     */
    public static Locale exerciseNameLocale() {
        Locale locale = LocaleContextHolder.getLocale();
        if (RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes
                && attributes.getRequest().getAttribute(NAME_ATTRIBUTE) instanceof Locale nameLocale) {
            return nameLocale;
        }
        return locale;
    }

    @Override
    public void setLocale(HttpServletRequest request, HttpServletResponse response, Locale locale) {
        throw new UnsupportedOperationException("The language is changed through the user settings");
    }
}
