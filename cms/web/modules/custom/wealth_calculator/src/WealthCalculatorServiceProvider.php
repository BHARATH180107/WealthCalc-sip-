<?php

namespace Drupal\wealth_calculator;

use Drupal\Core\DependencyInjection\ContainerBuilder;
use Drupal\Core\DependencyInjection\ServiceProviderBase;

/**
 * Modifies the service container to enable CORS for the Wealth Calculator.
 */
class WealthCalculatorServiceProvider extends ServiceProviderBase {

  /**
   * {@inheritdoc}
   */
  public function alter(ContainerBuilder $container) {
    // Enable CORS for JSON:API and other REST endpoints.
    $cors_config = $container->getParameter('cors.config');
    
    // If not set, initialize with defaults
    if (!$cors_config) {
      $cors_config = [
        'enabled' => false,
        'allowedHeaders' => [],
        'allowedMethods' => [],
        'allowedOrigins' => [],
        'exposedHeaders' => false,
        'maxAge' => false,
        'supportsCredentials' => false,
      ];
    }

    $cors_config['enabled'] = TRUE;
    $cors_config['allowedOrigins'] = ['*']; // In production, restrict to http://localhost:3000
    $cors_config['allowedMethods'] = ['GET', 'POST', 'OPTIONS', 'PATCH', 'DELETE'];
    $cors_config['allowedHeaders'] = ['*'];
    
    $container->setParameter('cors.config', $cors_config);
  }

}
